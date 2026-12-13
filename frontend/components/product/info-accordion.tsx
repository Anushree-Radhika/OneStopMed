import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import type { InfoSection } from "@/lib/product-data"

export function InfoAccordion({ sections }: { sections: InfoSection[] }) {
  return (
    <div>
      <h2 className="mb-6 text-2xl font-bold">More Info</h2>
      <Accordion type="single" collapsible defaultValue={sections[0]?.id} className="w-full">
        {sections.map((section) => (
          <AccordionItem key={section.id} value={section.id}>
            <AccordionTrigger className="text-base font-semibold">
              {section.title}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground space-y-3 leading-relaxed">
              {section.content.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
