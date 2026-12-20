import React, { useEffect, useState } from 'react'
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    LabelList,
    ResponsiveContainer,
} from 'recharts'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import ToggleButton from '@mui/material/ToggleButton'
import { addSatisfaction, checkSatisfaction, getSatisfaction } from '../api/api'
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    CircularProgress,
    Grid,
    Paper,
    Slider,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Typography,
    useTheme,
} from '@mui/material'
import EqualizerIcon from '@mui/icons-material/Equalizer'
import BarChartIcon from '@mui/icons-material/BarChart'
import TableRowsIcon from '@mui/icons-material/TableRows'
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt'
import EventRepeatIcon from '@mui/icons-material/EventRepeat'
import PageHeader from './common/PageHeader'
import { LoadingState, ServerErrorState, SignInRequiredState, StateView } from './common/StateViews'

const categories = [
    { key: 'Service', label: 'Service' },
    { key: 'Availability', label: 'Availability' },
    { key: 'Cleanly', label: 'Cleanliness' },
    { key: 'lessons', label: 'Lessons' },
    { key: 'Staff', label: 'Staff' },
] as const;

type ChartRow = { name: string; value: number };

export default function Satisfaction() {
    const theme = useTheme();
    const [addToday, setAddToday] = useState<number | undefined>(-1);
    // null while loading; an array once loaded; false if it could not be loaded.
    const [chartData, setChartData] = useState<ChartRow[] | null | false>(null);
    const [responses, setResponses] = useState(0);
    const [view, setView] = useState<'chart' | 'table'>('chart');
    const [sending, setSending] = useState(false);

    const handleResponse = (response: number | undefined) => {
        switch (response) {
            case 0:
                setAddToday(0)     // can add today's feedback
                break;
            case 200:
                setAddToday(200)   // feedback was just sent
                break;
            case 409:
                setAddToday(409);
                break;
            case undefined:
                setAddToday(undefined);
                break;
            case 401:
                setAddToday(401);
                break;
            default:
                break;
        }
    }

    const calculateAverage = (data: any[]) => {
        const averages: any = {};
        categories.forEach(({ key }) => {
            const sum = data.reduce((acc, item) => acc + Number(item[key] || 0), 0);
            averages[key] = data.length ? sum / data.length : 0;
        });
        return averages;
    };

    const showResults = (data: unknown) => {
        if (!Array.isArray(data)) {
            setChartData(false);
            return;
        }
        const averages = calculateAverage(data);
        setResponses(data.length);
        setChartData(categories.map(({ key, label }) => ({ name: label, value: Math.round(averages[key] * 10) / 10 })));
    };

    useEffect(() => {
        const fetchSatisfactionData = async () => {
            const res = await checkSatisfaction();
            handleResponse(res == 200 ? 0 : res);

            const response = await getSatisfaction();
            showResults(response);
        }

        fetchSatisfactionData();
    }, []);

    const [satisfaction, setSatisfaction] = useState({
        Service: 50,
        Availability: 50,
        Cleanly: 50,
        lessons: 50,
        Staff: 50,
    });

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSending(true);
        const response = await addSatisfaction(
            satisfaction.Service,
            satisfaction.Availability,
            satisfaction.Cleanly,
            satisfaction.lessons,
            satisfaction.Staff
        );
        setSending(false);
        if (Array.isArray(response)) {
            // [all feedback, status]
            showResults(response[0]);
            handleResponse(200);
        } else {
            handleResponse(response);
        }
    }

    const overall = chartData && responses > 0
        ? Math.round(chartData.reduce((acc, row) => acc + row.value, 0) / chartData.length)
        : null;

    const ink = theme.palette.text.secondary;
    const grid = theme.palette.divider;

    const results = chartData === null ? (
        <LoadingState compact label="Loading results…" />
    ) : chartData === false ? (
        <ServerErrorState compact />
    ) : responses === 0 ? (
        <StateView compact icon={<EqualizerIcon />} title="No feedback yet" message="Be the first to tell us how we're doing." />
    ) : view === 'chart' ? (
        <Box sx={{ width: '100%', height: 320 }} role="img" aria-label="Average score for each category, out of 100">
            <ResponsiveContainer>
                <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 48, bottom: 4, left: 8 }} barCategoryGap={10}>
                    <CartesianGrid horizontal={false} stroke={grid} />
                    <XAxis type="number" domain={[0, 100]} ticks={[0, 25, 50, 75, 100]} tick={{ fill: ink, fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={96} tick={{ fill: theme.palette.text.primary, fontSize: 13 }} axisLine={false} tickLine={false} />
                    <Tooltip
                        cursor={{ fill: 'rgba(2,119,189,0.06)' }}
                        formatter={(value: number) => [`${value} / 100`, 'Average score']}
                        contentStyle={{ borderRadius: 10, border: `1px solid ${grid}`, boxShadow: '0 4px 16px rgba(15,42,61,0.12)' }}
                    />
                    <Bar dataKey="value" fill={theme.palette.primary.main} radius={[0, 4, 4, 0]} maxBarSize={28} isAnimationActive={false}>
                        <LabelList dataKey="value" position="right" style={{ fill: theme.palette.text.primary, fontSize: 12, fontWeight: 600 }} />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </Box>
    ) : (
        <Table size="small" aria-label="Average score for each category">
            <TableHead>
                <TableRow>
                    <TableCell>Category</TableCell>
                    <TableCell align="right">Average score (out of 100)</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {chartData.map((row) => (
                    <TableRow key={row.name}>
                        <TableCell>{row.name}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>{row.value}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );

    const feedbackPanel =
        addToday === -1 ? (
            <LoadingState compact />
        ) : addToday === 0 ? (
            <Box component="form" onSubmit={handleSubmit}>
                <Typography variant="h6" component="h2">Rate your visit</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Move each slider from 1 (poor) to 100 (excellent).
                </Typography>
                <Stack spacing={2.5}>
                    {categories.map(({ key, label }) => (
                        <Box key={key}>
                            <Stack direction="row" justifyContent="space-between">
                                <Typography id={`slider-${key}`} sx={{ fontWeight: 600 }}>{label}</Typography>
                                <Typography color="primary.main" sx={{ fontWeight: 700 }}>{satisfaction[key]}</Typography>
                            </Stack>
                            <Slider
                                aria-labelledby={`slider-${key}`}
                                value={satisfaction[key]}
                                min={1}
                                max={100}
                                onChange={(_e, value) => setSatisfaction((prev) => ({ ...prev, [key]: value as number }))}
                            />
                        </Box>
                    ))}
                </Stack>
                <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    fullWidth
                    disabled={sending}
                    startIcon={sending ? <CircularProgress size={18} color="inherit" /> : undefined}
                    sx={{ mt: 2 }}
                >
                    {sending ? 'Sending…' : 'Send feedback'}
                </Button>
            </Box>
        ) : addToday === 200 ? (
            <StateView compact icon={<ThumbUpAltIcon />} tone="success" title="Thank you for your feedback!" message="We will use it to improve our service." />
        ) : addToday === 409 ? (
            <StateView compact icon={<EventRepeatIcon />} tone="info" title="You already rated us today" message="You can share feedback once a day. Come back tomorrow!" />
        ) : addToday === 401 ? (
            <SignInRequiredState compact message="Sign in to share your feedback with us." />
        ) : (
            <Alert severity="warning">We can't reach the server right now. Please try again later.</Alert>
        );

    return (
        <>
            <PageHeader
                icon={<EqualizerIcon />}
                title="Satisfaction"
                subtitle="How our swimmers rate us, and a place to tell us how we did."
            />
            <Grid container spacing={3}>
                <Grid item xs={12} md={7}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                            <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} sx={{ mb: 2 }}>
                                <Box>
                                    <Typography variant="h6" component="h2">What swimmers say</Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Average score per category, out of 100
                                    </Typography>
                                </Box>
                                <ToggleButtonGroup
                                    size="small"
                                    value={view}
                                    exclusive
                                    onChange={(_e, v) => v && setView(v)}
                                    aria-label="Show results as"
                                >
                                    <ToggleButton value="chart" aria-label="Chart"><BarChartIcon fontSize="small" /></ToggleButton>
                                    <ToggleButton value="table" aria-label="Table"><TableRowsIcon fontSize="small" /></ToggleButton>
                                </ToggleButtonGroup>
                            </Stack>

                            {overall !== null && (
                                <Paper variant="outlined" sx={{ p: 2, mb: 2, display: 'flex', alignItems: 'baseline', gap: 1.5, borderRadius: 3 }}>
                                    <Typography sx={{ fontSize: '2.25rem', fontWeight: 800, lineHeight: 1 }}>{overall}</Typography>
                                    <Typography color="text.secondary">
                                        overall score · {responses} {responses === 1 ? 'response' : 'responses'}
                                    </Typography>
                                </Paper>
                            )}
                            {results}
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={5}>
                    <Card sx={{ height: '100%' }}>
                        <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
                            {feedbackPanel}
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </>
    )
}
