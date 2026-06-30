import type { Theme } from '@mui/material/styles';

export const prosemirrorEditorSx = (theme: Theme) =>
  ({
    '--pm-blockquote-border-color': theme.palette.divider,
    '--pm-hr-color': theme.palette.divider,
    '--pm-menu-active-bg': theme.palette.action.selected,
    '--pm-menu-dropdown-bg': theme.palette.background.paper,
    '--pm-menu-dropdown-border-color': theme.palette.divider,
    '--pm-menu-dropdown-color': theme.palette.text.primary,
    '--pm-menu-hover-bg': theme.palette.action.hover,
    '--pm-menubar-bg': theme.palette.background.paper,
    '--pm-menubar-border-color': theme.palette.divider,
    '--pm-menubar-color': theme.palette.text.secondary,
    '--pm-menuseparator-color': theme.palette.divider,
    '--pm-prompt-bg': theme.palette.background.paper,
    '--pm-prompt-border-color': theme.palette.divider,
    '--pm-prompt-color': theme.palette.text.primary,
    '--pm-prompt-input-bg': theme.palette.action.hover,
  }) as const;
