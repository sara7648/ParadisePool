import React, { useEffect, useState } from 'react';
import axios from 'axios';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import WaterDropIcon from '@mui/icons-material/WaterDrop';
import ThermostatIcon from '@mui/icons-material/Thermostat';
import CloudOffIcon from '@mui/icons-material/CloudOff';

interface WeatherData {
    coord: {
        lon: number;
        lat: number;
    };
    weather: {
        description: string;
    }[];
    base: string;
    main: {
        temp: number;
        feels_like: number;
        temp_min: number;
        temp_max: number;
        pressure: number;
    };
    visibility: number;
}

// Set VITE_OPENWEATHER_API_KEY in React.tsx/.env.local (see .env.example).
const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const LATITUDE = '31.926614007416106';
const LONGITUDE = '35.041902450100054';
const API_URL = `https://api.openweathermap.org/data/2.5/weather?lat=${LATITUDE}&lon=${LONGITUDE}&units=metric&appid=${API_KEY}`;

const glass = {
    width: '100%',
    maxWidth: 360,
    p: 3,
    borderRadius: 4,
    color: '#fff',
    bgcolor: 'rgba(255,255,255,0.14)',
    border: '1px solid rgba(255,255,255,0.25)',
    backdropFilter: 'blur(14px)',
    boxShadow: '0 20px 50px rgba(0,0,0,0.25)',
};

// Today's pool water temperature, worked out from the local weather. Shown on the landing page.
const WeatherWidget: React.FC = () => {
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(API_URL);
                setWeatherData(response.data);
            } catch (error) {
                console.error('Error fetching weather data:', error);
                setFailed(true);
            }
        };

        fetchData();
    }, []);

    const calculatePoolTemperature = (weatherTemperature: number): number => {
        const recommendedTemperature = weatherTemperature + 2;
        return recommendedTemperature;
    };

    if (failed) {
        return (
            <Box sx={glass}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                    <CloudOffIcon />
                    <Box>
                        <Typography sx={{ fontWeight: 700 }}>Water temperature</Typography>
                        <Typography variant="body2" sx={{ opacity: 0.85 }}>
                            Not available right now. Please check again later.
                        </Typography>
                    </Box>
                </Stack>
            </Box>
        );
    }

    if (!weatherData) {
        return (
            <Box sx={glass} role="status" aria-label="Loading water temperature">
                <Skeleton variant="text" width="50%" sx={{ bgcolor: 'rgba(255,255,255,0.25)' }} />
                <Skeleton variant="text" width="70%" height={72} sx={{ bgcolor: 'rgba(255,255,255,0.25)' }} />
                <Skeleton variant="text" width="60%" sx={{ bgcolor: 'rgba(255,255,255,0.25)' }} />
            </Box>
        );
    }

    const weatherTemperature = weatherData.main.temp;
    const poolTemperature = calculatePoolTemperature(weatherTemperature);
    const description = weatherData.weather?.[0]?.description;

    return (
        <Box sx={glass}>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ opacity: 0.9 }}>
                <WaterDropIcon fontSize="small" />
                <Typography variant="overline" sx={{ letterSpacing: '0.12em', fontWeight: 700 }}>
                    Pool water today
                </Typography>
            </Stack>
            <Typography sx={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.1, mt: 0.5 }}>
                {poolTemperature.toFixed(1)}°C
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.85 }}>
                Recommended pool temperature
            </Typography>
            <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.25)' }} />
            <Stack direction="row" spacing={1} alignItems="center">
                <ThermostatIcon fontSize="small" />
                <Typography variant="body2">
                    Outside: <b>{weatherTemperature.toFixed(1)}°C</b>
                    {description && <Box component="span" sx={{ textTransform: 'capitalize' }}> · {description}</Box>}
                </Typography>
            </Stack>
        </Box>
    );
};

export default WeatherWidget;
