export const settingsContent = {
    flexDirection: "column",
    w: { base: "100%", sm: "100%", md: "100%", xl: "900px" },
    mx: "auto",
    padding: { base: "12px", sm: "12px", md: "0" },
};

export const settingsInner = {
    bg: "#FFF", p: 6, boxShadow: "var(--gemcrm-shadow)"
}

export const primaryBtn = {
    size: "sm", bg: "var(--gemcrm-primary-color)", border: "1px solid var(--gemcrm-primary-color)", _hover: { opacity: 0.9 }
}

export const clearBtn = {
    size: "sm", bg: "transparent", color: "var(--gemcrm-primary-color)", _hover: { color: "blue.400" }
}

export const secondaryBtn = {
    size: "sm", bg: "transparent", color: "var(--gemcrm-font-color)"
}

export const responsiveContent = {
    minW: { base: "100%", md: "100%", lg: "680px", xl: "700px" },
    maxW: { base: "100%", md: "100%", lg: "680px", xl: "700px" }
};

export const inlineBtn = {
    display: "flex",
    justifyContent: "flex-start",
    gap: "4px",
    minW: "auto",
    h: "auto",
};

export const simpleBtn = {
    minW: "auto",
    h: "auto"
};
