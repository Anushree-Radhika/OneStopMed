/**
 * A wide Platform mega menu with feature, resource and company columns beside a tutorial and a contact panel.
 */
import {
  ArrowRightIcon,
  BarChartIcon,
  BookOpenIcon,
  CodeIcon,
  FileTextIcon,
  type LucideIcon,
  PaletteIcon,
  ShieldIcon,
  SparklesIcon,
  VideoIcon,
  ZapIcon,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";

interface Feature {
  description: string;
  href: string;
  icon: LucideIcon;
  label: string;
}

interface FeatureGroup {
  items: Feature[];
  title: string;
}

interface MenuLink {
  href: string;
  icon?: LucideIcon;
  label: string;
}

interface LinkGroup {
  items: MenuLink[];
  title: string;
}

const featureGroups: FeatureGroup[] = [
  {
    items: [
      {
        description: "Intelligent code suggestions",
        href: "#",
        icon: SparklesIcon,
        label: "AI Assistant",
      },
      {
        description: "Advanced syntax highlighting",
        href: "#",
        icon: CodeIcon,
        label: "Code Editor",
      },
      {
        description: "Visual design system builder",
        href: "#",
        icon: PaletteIcon,
        label: "Design Tools",
      },
    ],
    title: "CORE FEATURES",
  },
  {
    items: [
      {
        description: "Real-time performance insights",
        href: "#",
        icon: BarChartIcon,
        label: "Analytics",
      },
      {
        description: "Enterprise-grade protection",
        href: "#",
        icon: ShieldIcon,
        label: "Security",
      },
      {
        description: "Workflow automation tools",
        href: "#",
        icon: ZapIcon,
        label: "Automation",
      },
    ],
    title: "ADVANCED",
  },
];

const linkGroups: LinkGroup[] = [
  {
    items: [
      { href: "#", icon: FileTextIcon, label: "Documentation" },
      { href: "#", icon: VideoIcon, label: "Video Tutorials" },
      { href: "#", icon: BookOpenIcon, label: "Guides" },
    ],
    title: "RESOURCES",
  },
  {
    items: [
      { href: "#", label: "About" },
      { href: "#", label: "Blog" },
      { href: "#", label: "Careers" },
    ],
    title: "COMPANY",
  },
];

const NavigationMenuFullMegaMenu = () => (
  <div className="rounded-md border bg-background p-px">
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Platform</NavigationMenuTrigger>
          <NavigationMenuContent>
            <div className="grid w-[calc(100vw-2rem)] max-w-[900px] grid-cols-1 gap-4 p-3 sm:grid-cols-2 sm:gap-6 sm:p-4 lg:grid-cols-[2fr_1fr_1fr]">
              <div className="flex flex-col gap-4">
                {featureGroups.map((group) => (
                  <div className="flex flex-col gap-1" key={group.title}>
                    <h4 className="mb-2 px-2 font-semibold text-muted-foreground text-sm">
                      {group.title}
                    </h4>
                    {group.items.map((feature) => (
                      <NavigationMenuLink
                        className="items-start gap-2"
                        key={feature.label}
                        render={<Link href={feature.href} />}
                      >
                        <feature.icon aria-hidden="true" className="size-5" />
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium">{feature.label}</span>
                          <span className="text-muted-foreground">
                            {feature.description}
                          </span>
                        </div>
                      </NavigationMenuLink>
                    ))}
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-4">
                {linkGroups.map((group) => (
                  <div className="flex flex-col gap-1" key={group.title}>
                    <h4 className="mb-2 px-2 font-semibold text-muted-foreground text-sm">
                      {group.title}
                    </h4>
                    {group.items.map((item) => (
                      <NavigationMenuLink
                        className="font-medium"
                        key={item.label}
                        render={<Link href={item.href} />}
                      >
                        {item.icon ? (
                          <item.icon aria-hidden="true" className="size-4" />
                        ) : null}
                        {item.label}
                      </NavigationMenuLink>
                    ))}
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-3 rounded-lg bg-muted p-4">
                  <div className="aspect-video rounded bg-background" />
                  <h4 className="font-semibold">Getting Started</h4>
                  <p className="text-muted-foreground text-sm">
                    Learn the basics in just 5 minutes
                  </p>
                  <Button className="w-full" size="sm">
                    Watch Tutorial
                    <ArrowRightIcon
                      aria-hidden="true"
                      className="rtl:rotate-180"
                      data-icon="inline-end"
                    />
                  </Button>
                </div>
                <div className="flex flex-col gap-1 rounded-lg bg-primary/5 p-4">
                  <h4 className="font-semibold">Need Help?</h4>
                  <p className="text-muted-foreground text-sm">
                    Talk to our sales team
                  </p>
                  <Button className="mt-2 w-full" size="sm" variant="outline">
                    Contact Sales
                  </Button>
                </div>
              </div>
            </div>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
);

export default NavigationMenuFullMegaMenu;