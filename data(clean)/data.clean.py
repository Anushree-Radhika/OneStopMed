import csv
import json
import re
from abc import ABC, abstractmethod
from pathlib import Path
from typing import Any, Dict, List, Optional


TARGET_COLUMNS = [
    "product_name",
    "manufacturer",
    "type",
    "sub_category",
    "packsize",
    "price",
    "composition",
    "image_url",
    "description",
]


class MedicineRecord:
    """Unified medicine entity with explicit 'null' defaults and structured clinical metadata."""

    def __init__(
        self,
        product_name: str = "",
        manufacturer: str = "",
        med_type: str = "",
        sub_category: str = "",
        packsize: str = "",
        price: str = "",
        composition: str = "",
        image_url: str = "",
        meta: Optional[Dict[str, Any]] = None,
    ):
        self.product_name = product_name.strip()
        self.manufacturer = re.sub(r"\s+", " ", manufacturer).strip()
        self.type = med_type.strip()
        self.sub_category = sub_category.strip()
        self.packsize = packsize.strip()
        self.price = price.strip()
        self.composition = re.sub(r"\s+", " ", composition).strip()
        self.image_url = image_url.strip()
        self.meta: Dict[str, Any] = meta or {}

    @property
    def merge_key(self) -> str:
        return re.sub(r"\s+", " ", self.product_name.lower()).strip()

    def merge_with(self, other: "MedicineRecord") -> None:
        """Fills missing columns from other and unions clinical metadata cleanly."""
        for field in ["manufacturer", "type", "sub_category", "packsize", "price", "image_url"]:
            if not getattr(self, field) and getattr(other, field):
                setattr(self, field, getattr(other, field))

        if not self.composition and other.composition:
            self.composition = other.composition
        elif len(other.composition) > len(self.composition) and "(" in other.composition:
            self.composition = other.composition

        for key, val in other.meta.items():
            if val in (None, "", [], {}):
                continue
            if key not in self.meta or self.meta[key] in (None, "", [], {}):
                self.meta[key] = val
            elif isinstance(self.meta[key], list) and isinstance(val, list):
                seen = {json.dumps(x, sort_keys=True) for x in self.meta[key]}
                for item in val:
                    sig = json.dumps(item, sort_keys=True)
                    if sig not in seen:
                        self.meta[key].append(item)
                        seen.add(sig)

    @staticmethod
    def _or_null(value: str) -> str:
        cleaned = value.strip()
        return cleaned if cleaned else "null"

    def to_dict(self) -> Dict[str, str]:
        desc_str = json.dumps(self.meta, ensure_ascii=False) if self.meta else "null"
        return {
            "product_name": self._or_null(self.product_name),
            "manufacturer": self._or_null(self.manufacturer),
            "type": self._or_null(self.type),
            "sub_category": self._or_null(self.sub_category),
            "packsize": self._or_null(self.packsize),
            "price": self._or_null(self.price),
            "composition": self._or_null(self.composition),
            "image_url": self._or_null(self.image_url),
            "description": desc_str,
        }


class BaseNormalizer(ABC):
    @abstractmethod
    def normalize(self, row: Dict[str, str]) -> Optional[MedicineRecord]:
        pass

    @staticmethod
    def _clean_price(raw_price: str) -> str:
        match = re.search(r"\d+(?:\.\d+)?", raw_price or "")
        return match.group(0) if match else ""


class File1Normalizer(BaseNormalizer):
    def normalize(self, row: Dict[str, str]) -> Optional[MedicineRecord]:
        name = (row.get("name") or "").strip()
        if not name:
            return None

        comp_parts = [
            (row.get("short_composition1") or "").strip(),
            (row.get("short_composition2") or "").strip(),
        ]
        composition = " + ".join([c for c in comp_parts if c])

        return MedicineRecord(
            product_name=name,
            manufacturer=row.get("manufacturer_name") or "",
            med_type=row.get("type") or "",
            packsize=row.get("pack_size_label") or "",
            price=self._clean_price(row.get("price(₹)") or ""),
            composition=composition,
        )


class File2Normalizer(BaseNormalizer):
    PACK_PATTERN = re.compile(
        r"^((?:strip|bottle|packet|tube|box|vial|ampoule|jar|sachet|inhaler|drop|pen|kit)\s+of\s+[\d.]+\s*[a-zA-Z]+)",
        re.IGNORECASE,
    )

    def normalize(self, row: Dict[str, str]) -> Optional[MedicineRecord]:
        name = (row.get("Medicine Name") or "").strip()
        if not name:
            return None

        raw_type_col = re.sub(r"(?:ADD|not available)\s*$", "", (row.get("Type of Medicine") or "").strip())
        raw_comp_col = re.sub(r"(?:ADD|not available)\s*$", "", (row.get("Composition") or "").strip())
        raw_prod_col = (row.get("Product Name") or "").strip()

        packsize, manufacturer, first_salt_prefix = self._parse_concatenated_field(raw_type_col)
        full_composition = f"{first_salt_prefix} {raw_comp_col}".strip() if first_salt_prefix else raw_comp_col

        mrp_match = re.search(r"MRP₹\s*(\d+(?:\.\d+)?)", raw_prod_col)
        price = mrp_match.group(1) if mrp_match else self._clean_price(row.get("Price") or "")

        return MedicineRecord(
            product_name=name,
            manufacturer=manufacturer,
            packsize=packsize,
            price=price,
            composition=full_composition,
            image_url=(row.get("Image URL") or "").strip(),
        )

    def _parse_concatenated_field(self, text: str) -> tuple[str, str, str]:
        packsize = ""
        remainder = text
        pack_match = self.PACK_PATTERN.match(text)
        if pack_match:
            packsize = pack_match.group(1).strip()
            remainder = text[pack_match.end():].strip()

        boundary = re.search(r"([a-z])([A-Z][a-zA-Z0-9\-]*)$", remainder)
        if boundary:
            split_idx = boundary.start(2)
            return packsize, remainder[:split_idx].strip(), remainder[split_idx:].strip()
        return packsize, remainder, ""


class File3Normalizer(BaseNormalizer):
    def normalize(self, row: Dict[str, str]) -> Optional[MedicineRecord]:
        name = (row.get("product_name") or "").strip()
        if not name:
            return None

        meta = self._extract_clinical_meta(row)

        return MedicineRecord(
            product_name=name,
            manufacturer=row.get("product_manufactured") or "",
            sub_category=(row.get("sub_category") or "").strip(),
            price=self._clean_price(row.get("product_price") or ""),
            composition=row.get("salt_composition") or "",
            meta=meta,
        )

    def _extract_clinical_meta(self, row: Dict[str, str]) -> Dict[str, Any]:
        meta: Dict[str, Any] = {}

        side_effects = [s.strip() for s in (row.get("side_effects") or "").split(",") if s.strip()]
        if side_effects:
            meta["side_effects"] = side_effects

        interactions = self._parse_interactions(row.get("drug_interactions") or "")
        if interactions:
            meta["drug_interactions"] = interactions

        overview = re.sub(r"\s+", " ", (row.get("medicine_desc") or "")).strip()
        if overview:
            meta["overview"] = overview

        return meta

    @staticmethod
    def _parse_interactions(raw: str) -> List[Dict[str, str]]:
        raw = raw.strip()
        if not raw:
            return []
        try:
            data = json.loads(raw)
            drugs = data.get("drug", [])
            brands = data.get("brand", [])
            effects = data.get("effect", [])
            return [
                {
                    "drug": d.strip(),
                    "brand": brands[i].strip() if i < len(brands) else "",
                    "effect": effects[i].strip() if i < len(effects) else "",
                }
                for i, d in enumerate(drugs)
                if d.strip()
            ]
        except (json.JSONDecodeError, AttributeError):
            return []


class File4Normalizer(File3Normalizer):
    def normalize(self, row: Dict[str, str]) -> Optional[MedicineRecord]:
        name = (row.get("name") or "").strip()
        if not name:
            return None

        composition = (row.get("salt_composition") or "").strip()
        if not composition:
            comp_parts = [
                (row.get("short_composition1") or "").strip(),
                (row.get("short_composition2") or "").strip(),
            ]
            composition = " + ".join([c for c in comp_parts if c])

        return MedicineRecord(
            product_name=name,
            manufacturer=row.get("manufacturer_name") or "",
            med_type=row.get("type") or "",
            packsize=row.get("pack_size_label") or "",
            price=self._clean_price(row.get("price") or ""),
            composition=composition,
            meta=self._extract_clinical_meta(row),
        )


class MedicineCatalog:
    def __init__(self):
        self._records: Dict[str, MedicineRecord] = {}
        self.duplicates_merged = 0

    def ingest_csv(self, filepath: str, normalizer: BaseNormalizer) -> "MedicineCatalog":
        with Path(filepath).open(mode="r", encoding="utf-8-sig", newline="") as f:
            reader = csv.DictReader(f)
            for raw_row in reader:
                record = normalizer.normalize(raw_row)
                if record is None or not record.merge_key:
                    continue
                self.add_record(record)
        return self

    def add_record(self, record: MedicineRecord) -> None:
        key = record.merge_key
        if key in self._records:
            self._records[key].merge_with(record)
            self.duplicates_merged += 1
        else:
            self._records[key] = record

    def export_csv(self, output_path: str) -> int:
        with Path(output_path).open(mode="w", encoding="utf-8", newline="") as f:
            writer = csv.DictWriter(f, fieldnames=TARGET_COLUMNS, restval="null")
            writer.writeheader()
            for record in self._records.values():
                writer.writerow(record.to_dict())
        return len(self._records)

    def head(self, n: int = 5) -> None:
        for i, record in enumerate(list(self._records.values())[:n], start=1):
            print(f"{i}. {record.to_dict()}")


if __name__ == "__main__":
    catalog = MedicineCatalog()
    catalog.ingest_csv("file1.csv", File1Normalizer())
    catalog.ingest_csv("file2.csv", File2Normalizer())
    catalog.ingest_csv("file3.csv", File3Normalizer())
    catalog.ingest_csv("file4.csv", File4Normalizer())

    total = catalog.export_csv("merged_1234.csv")
    print(f"Final unique medicines: {total} | Duplicates merged: {catalog.duplicates_merged}")
    catalog.head(5)