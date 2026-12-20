import { alpha, createTheme } from '@mui/material/styles';

// One theme for the whole site: ocean blues and aqua, soft rounded surfaces.
const ocean = '#0277BD';
const aqua = '#00ACC1';
const ink = '#0F2A3D';

const theme = createTheme({
    palette: {
        primary: { main: ocean, light: '#4FC3F7', dark: '#01579B', contrastText: '#fff' },
        secondary: { main: aqua, light: '#5DDEF4', dark: '#007C91', contrastText: '#fff' },
        success: { main: '#2E7D32' },
        warning: { main: '#ED6C02' },
        error: { main: '#D32F2F' },
        background: { default: '#F3F8FB', paper: '#FFFFFF' },
        text: { primary: ink, secondary: '#4A6275' },
        divider: alpha(ink, 0.1),
    },
    // Base radius stays at MUI's 4px, because sx `borderRadius: n` means n x this value.
    shape: { borderRadius: 4 },
    typography: {
        fontFamily: '"Inter", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
        h1: { fontWeight: 800, letterSpacing: '-0.02em' },
        h2: { fontWeight: 800, letterSpacing: '-0.02em' },
        h3: { fontWeight: 700, letterSpacing: '-0.01em' },
        h4: { fontWeight: 700, letterSpacing: '-0.01em' },
        h5: { fontWeight: 700 },
        h6: { fontWeight: 600 },
        subtitle1: { fontWeight: 500 },
        button: { textTransform: 'none', fontWeight: 600 },
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: { backgroundColor: '#F3F8FB' },
                a: { color: ocean },
            },
        },
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: { borderRadius: 10, paddingInline: 18 },
                sizeLarge: { paddingBlock: 10, fontSize: '1rem' },
            },
        },
        MuiCard: {
            defaultProps: { elevation: 0 },
            styleOverrides: {
                root: {
                    borderRadius: 16,
                    border: `1px solid ${alpha(ink, 0.08)}`,
                    boxShadow: `0 1px 2px ${alpha(ink, 0.04)}, 0 4px 16px ${alpha(ink, 0.04)}`,
                },
            },
        },
        MuiPaper: {
            styleOverrides: { rounded: { borderRadius: 16 } },
        },
        MuiDialog: {
            styleOverrides: { paper: { borderRadius: 18 } },
        },
        MuiDialogTitle: {
            styleOverrides: { root: { fontWeight: 700, fontSize: '1.25rem' } },
        },
        MuiTextField: {
            defaultProps: { variant: 'outlined' },
        },
        MuiOutlinedInput: {
            styleOverrides: { root: { borderRadius: 10, backgroundColor: '#fff' } },
        },
        MuiChip: {
            styleOverrides: { root: { fontWeight: 600 } },
        },
        MuiTableCell: {
            styleOverrides: {
                head: {
                    fontWeight: 700,
                    color: '#4A6275',
                    backgroundColor: '#F7FAFC',
                    textTransform: 'uppercase',
                    fontSize: '0.75rem',
                    letterSpacing: '0.04em',
                },
            },
        },
        MuiAlert: {
            styleOverrides: { root: { borderRadius: 12, alignItems: 'center' } },
        },
        MuiTab: {
            styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 56 } },
        },
        MuiStepLabel: {
            styleOverrides: { label: { fontWeight: 500 } },
        },
    },
});

export default theme;
