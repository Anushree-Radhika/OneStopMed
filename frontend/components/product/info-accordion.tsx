import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
export type InfoSection = { id: string; title: string; content: string[] }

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
              {section.content.map((line, index) => (
                <p key={`${section.id}-${index}`} className="flex gap-2">
                  {section.id === "delivery" ? null : <span aria-hidden="true">•</span>}
                  <span>{line}</span>
                </p>
              ))}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
