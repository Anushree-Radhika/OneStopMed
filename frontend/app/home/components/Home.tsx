import HCarousel from "@/app/components/Carousel";
import SimpleProductList from "@/components/creative-tim/blocks/simple-product-list";
import {Footer2} from "@/components/footer2"
export default function HomeP() {
  return (
    <>
        <div className="w-full">
            <HCarousel />
        </div>
        <div id="pastsearches">
            <SimpleProductList />
        </div>
        <div id="pharmacy">
            <SimpleProductList />
        </div>
        <div id="ayurveda">
            <SimpleProductList />
        </div>
        <div>
            <Footer2 />
        </div>
    </>
    )
}