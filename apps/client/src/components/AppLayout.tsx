import type { SvgIconComponent } from '@mui/icons-material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import DescriptionIcon from '@mui/icons-material/Description';
import LightModeIcon from '@mui/icons-material/LightMode';
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness';
import type { ThemeProviderProps } from '@mui/material';
import {
  AppBar,
  Box,
  ClickAwayListener,
  Container,
  IconButton,
  Paper,
  Popper,
  ToggleButton,
  ToggleButtonGroup,
  Toolbar,
  Tooltip,
  Typography,
  useColorScheme,
} from '@mui/material';
import { Link } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import type { FC, MouseEvent, PropsWithChildren } from 'react';

type PaletteMode = NonNullable<ThemeProviderProps['defaultMode']>;

const paletteModeOptions: { icon: SvgIconComponent; label: string; value: PaletteMode }[] = [
  { icon: LightModeIcon, label: 'Light', value: 'light' },
  { icon: DarkModeIcon, label: 'Dark', value: 'dark' },
  { icon: SettingsBrightnessIcon, label: 'System', value: 'system' },
];

const PaletteModeSwitcher: FC = () => {
  const { mode, setMode } = useColorScheme();
  const anchorRef = useRef<HTMLButtonElement>(null);
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  if (!mode) {
    return null;
  }

  const currentOption = paletteModeOptions.find(option => option.value === mode);
  const CurrentIcon = currentOption?.icon ?? SettingsBrightnessIcon;

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleButtonClick = () => {
    setAnchorEl(previousAnchorEl => (previousAnchorEl ? null : anchorRef.current));
  };

  const handleChange = (_event: MouseEvent<HTMLElement>, newMode: null | PaletteMode) => {
    if (newMode !== null) {
      setMode(newMode);
      handleClose();
    }
  };

  return (
    <>
      <Tooltip title="Select Color Scheme">
        <IconButton
          aria-controls={open ? 'palette-mode-popper' : undefined}
          aria-expanded={open}
          aria-haspopup="true"
          aria-label="Color scheme"
          onClick={handleButtonClick}
          ref={anchorRef}
          size="small"
        >
          <CurrentIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Popper
        anchorEl={anchorEl}
        id="palette-mode-popper"
        open={open}
        placement="bottom-end"
        sx={{ zIndex: theme => theme.zIndex.tooltip }}
      >
        <ClickAwayListener
          onClickAway={event => {
            if (anchorRef.current?.contains(event.target as Node) === true) {
              return;
            }
            handleClose();
          }}
        >
          <Paper elevation={4} sx={{ p: 0.5 }}>
            <ToggleButtonGroup exclusive onChange={handleChange} size="small" value={mode}>
              {paletteModeOptions.map(({ icon: Icon, label, value }) => (
                <ToggleButton aria-label={label} key={value} value={value}>
                  <Tooltip title={label}>
                    <Icon fontSize="small" />
                  </Tooltip>
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Paper>
        </ClickAwayListener>
      </Popper>
    </>
  );
};

export const AppLayout: FC<PropsWithChildren> = ({ children }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppBar elevation={0} position="static" sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
        <Toolbar>
          <DescriptionIcon sx={{ color: 'primary.main', mr: 1 }} />
          <Typography
            component={Link}
            sx={{
              color: 'inherit',
              flexGrow: 1,
              fontWeight: 500,
              textDecoration: 'none',
            }}
            to="/"
            variant="h6"
          >
            Docs
          </Typography>
          <PaletteModeSwitcher />
        </Toolbar>
      </AppBar>
      <Container maxWidth="lg" sx={{ flex: 1, py: 3 }}>
        {children}
      </Container>
    </Box>
  );
};
