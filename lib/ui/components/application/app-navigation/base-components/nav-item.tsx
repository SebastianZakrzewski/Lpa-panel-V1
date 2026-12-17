"use client";

import type { FC, HTMLAttributes, MouseEventHandler, ReactNode, RefAttributes } from "react";
import { ChevronDown, Share04 } from "@untitledui/icons";
import type { LinkProps as AriaLinkProps } from "react-aria-components";
import { Link as AriaLink } from "react-aria-components";
import { Badge } from "@/components/base/badges/badges";
import { cx, sortCx } from "@/utils/cx";

const styles = sortCx({
    root: "group relative flex max-h-9 w-full cursor-pointer items-center rounded-md bg-primary outline-focus-ring transition duration-100 ease-linear select-none hover:bg-primary_hover focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
    rootSelected: "bg-secondary hover:bg-secondary_hover",
});

const lpaStyles = sortCx({
    root: "group/item relative flex w-full cursor-pointer items-center rounded-xl px-3 py-3 outline-focus-ring transition duration-100 ease-linear select-none no-underline hover:bg-primary_hover focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
    rootSelected: "bg-quaternary hover:bg-quaternary lg:shadow-[inset_2px_0_0_0_var(--color-brand-solid)]",
    label: "flex-1 text-sm font-semibold text-primary transition-inherit-all group-hover/item:text-primary",
    labelSelected: "text-primary",
});

const trainerStyles = sortCx({
    root: "group/item relative flex h-9 w-full cursor-pointer items-center gap-3 rounded-lg px-2 outline-focus-ring transition duration-100 ease-linear select-none no-underline hover:bg-primary_hover focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2",
    rootSelected: "bg-tertiary hover:bg-tertiary",
    label: "flex-1 text-sm font-medium text-primary",
    labelSelected: "text-primary",
});

/**
 * Props shared between the collapsible and link variants
 */
interface NavItemCommonProps {
    /** Icon component to display. */
    icon?: FC<HTMLAttributes<HTMLOrSVGElement>>;
    /** Badge to display. */
    badge?: ReactNode;
    /** Whether the nav item is currently active. */
    current?: boolean;
    /** Whether to truncate the label text. */
    truncate?: boolean;
    /** Handler for click events. */
    onClick?: MouseEventHandler;
    /** Content to display. */
    children?: ReactNode;
    /** Visual variant. `lpa` is the admin rail. `trainer` is the quiet 36 px rail. */
    variant?: "default" | "lpa" | "trainer";
}

/**
 * Props for the collapsible variant (renders a `summary` element)
 */
export interface NavItemCollapsibleProps extends NavItemCommonProps {
    /** Type of the nav item. */
    type: "collapsible";
}

/**
 * Props for the link variants (anchor tag). Accepts all React Aria `Link` props such as `routerOptions`, `isDisabled` and `onPress`.
 */
export interface NavItemLinkProps extends NavItemCommonProps, Omit<AriaLinkProps, "children" | "className" | "onClick">, RefAttributes<HTMLAnchorElement> {
    /** Type of the nav item. */
    type: "link" | "collapsible-child";
    /** URL to navigate to when the nav item is clicked. */
    href?: AriaLinkProps["href"];
}

/** Union type of collapsible and link props */
export type NavItemBaseProps = NavItemCollapsibleProps | NavItemLinkProps;

export const NavItemBase = (props: NavItemBaseProps) => {
    const {
        icon: Icon,
        badge,
        current,
        truncate = true,
        onClick,
        children,
        variant = "default",
        ...rest
    } = props;

    const isTrainer = variant === "trainer";
    const isLpa = variant === "lpa";
    const showIcon = Boolean(Icon) && (isTrainer || !isLpa);

    const iconElement = showIcon && Icon && (
        <Icon
            aria-hidden="true"
            className={cx(
                "size-5 shrink-0 text-fg-quaternary transition-inherit-all group-hover/item:text-fg-quaternary_hover",
                !isTrainer && "mr-2",
                current && "text-fg-quaternary_hover",
            )}
        />
    );

    const badgeElement =
        badge && (typeof badge === "string" || typeof badge === "number") ? (
            <Badge className="ml-3" color="gray" type="pill-color" size="sm">
                {badge}
            </Badge>
        ) : (
            badge
        );

    const labelElement = (
        <span
            className={cx(
                isTrainer
                    ? cx(trainerStyles.label, truncate && "truncate", current && trainerStyles.labelSelected)
                    : isLpa
                      ? cx(lpaStyles.label, truncate && "truncate", current && lpaStyles.labelSelected)
                      : cx(
                            "flex-1 text-sm font-semibold text-secondary transition-inherit-all group-hover/item:text-secondary_hover",
                            truncate && "truncate",
                            current && "text-secondary_hover",
                        ),
            )}
        >
            {children}
        </span>
    );

    if (rest.type === "collapsible") {
        return (
            <summary className={cx("p-2", styles.root, current && styles.rootSelected)} onClick={onClick}>
                {iconElement}

                {labelElement}

                {badgeElement}

                <ChevronDown aria-hidden="true" className="ml-3 size-4 shrink-0 stroke-[2.5px] text-fg-quaternary in-open:-scale-y-100" />
            </summary>
        );
    }

    const { type, href, isDisabled, ...linkProps } = rest;

    const isExternal = href?.startsWith("http");
    const externalIcon = isExternal && <Share04 className="size-4 stroke-[2.5px] text-fg-quaternary" />;

    return (
        <AriaLink
            // Defaults that consumers can override through React Aria link props.
            target={isExternal ? "_blank" : "_self"}
            rel="noopener noreferrer"
            aria-current={current ? "page" : undefined}
            {...linkProps}
            // Dropping `href` when disabled prevents navigation via middle-click or "open in new tab".
            href={isDisabled ? undefined : href}
            isDisabled={isDisabled}
            onClick={onClick}
            className={cx(
                isTrainer
                    ? cx(trainerStyles.root, current && trainerStyles.rootSelected)
                    : isLpa
                      ? cx(lpaStyles.root, current && lpaStyles.rootSelected)
                      : cx(
                            type === "collapsible-child" ? "py-2 pr-3 pl-10" : "group/item p-2",
                            styles.root,
                            current && styles.rootSelected,
                        ),
                "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
            )}
        >
            {type === "link" && iconElement}
            {labelElement}
            {externalIcon}
            {badgeElement}
        </AriaLink>
    );
};
