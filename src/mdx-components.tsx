import defaultMdxComponents from "fumadocs-ui/mdx";
import type { MDXComponents } from "mdx/types";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";
import { OpenAPIPage } from "@/components/docs/api-page";

function ArchitecturalCards({
  className,
  ...props
}: ComponentProps<typeof defaultMdxComponents.Cards>) {
  return (
    <defaultMdxComponents.Cards
      {...props}
      className={twMerge(
        "gap-px border border-line bg-line",
        className,
      )}
    />
  );
}

function ArchitecturalCard({
  className,
  ...props
}: ComponentProps<typeof defaultMdxComponents.Card>) {
  return (
    <defaultMdxComponents.Card
      {...props}
      className={twMerge("border-0!", className)}
    />
  );
}

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    ...defaultMdxComponents,
    Cards: ArchitecturalCards,
    Card: ArchitecturalCard,
    OpenAPIPage,
    ...components,
  };
}
