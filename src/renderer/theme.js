import { createTheme } from '@mui/material';
export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#80e6bd', contrastText: '#102b20' },
    secondary: { main: '#bdd8a9' },
    success: { main: '#a9d694' },
    error: { main: '#f28f9b' },
    warning: { main: '#e2c580' },
    info: { main: '#a6c6cc' },
    background: { default: '#0b1114', paper: '#15201b' },
    text: { primary: '#eef3f1', secondary: '#a1b39f' },
    divider: '#304330',
  },
  typography: {
    fontFamily: 'Geist, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    button: { textTransform: 'none', fontWeight: 500, fontSize: 12 },
    h5: { fontWeight: 500, letterSpacing: -0.6 },
    body2: { fontSize: 13, lineHeight: 1.8 },
    caption: { fontSize: 11, lineHeight: 1.7 },
  },
  shape: { borderRadius: 7 },
  components: {
    MuiCssBaseline: { styleOverrides: { body: { backgroundColor: '#0b1114' } } },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { minHeight: 36, padding: '7px 13px', borderRadius: 5 },
        outlined: {
          borderColor: '#40583b',
          color: '#c2d8b4',
          '&:hover': { borderColor: '#7b9f68', background: '#aacd9010' },
        },
      },
    },
    MuiIconButton: { styleOverrides: { root: { borderRadius: 5 } } },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundImage: 'none',
          background: 'linear-gradient(135deg,#1b2a1e,#121e18)',
          border: '1px solid #40583b',
          boxShadow: '0 30px 100px #0009',
          borderRadius: 12,
        },
      },
    },
    MuiDialogTitle: {
      styleOverrides: {
        root: { padding: '24px 26px 10px', fontSize: 24, fontWeight: 500, letterSpacing: -0.6 },
      },
    },
    MuiDialogContent: { styleOverrides: { root: { padding: '12px 26px 20px' } } },
    MuiDialogActions: { styleOverrides: { root: { padding: '15px 26px 22px', gap: 6 } } },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: '#0f1b13',
          fontSize: 13,
          '& fieldset': { borderColor: '#40583b' },
          '&:hover fieldset': { borderColor: '#6a8a59' },
        },
      },
    },
    MuiInputLabel: { styleOverrides: { root: { color: '#a6ba9b', fontSize: 13 } } },
    MuiFormHelperText: {
      styleOverrides: { root: { fontSize: 11, marginLeft: 0, lineHeight: 1.7 } },
    },
    MuiSwitch: {
      styleOverrides: {
        switchBase: {
          '&.Mui-checked': { color: '#b8dc9f' },
          '&.Mui-checked + .MuiSwitch-track': { backgroundColor: '#71935d' },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          border: '1px solid #40583b',
          fontSize: 12,
          borderRadius: 7,
          backgroundImage: 'none',
        },
      },
    },
    MuiTooltip: {
      defaultProps: { enterDelay: 550 },
      styleOverrides: {
        tooltip: {
          fontFamily: 'Geist, sans-serif',
          background: '#2c4029',
          color: '#e0efd5',
          fontSize: 11,
          border: '1px solid #587649',
        },
      },
    },
  },
});
