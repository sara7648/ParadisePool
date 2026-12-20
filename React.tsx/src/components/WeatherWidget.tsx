import React, { useEffect, useState } from 'react';
import axios from 'axios';
import ripple from '../assets/SwimmingPool/loading.gif'
import Box from '@mui/material/Box';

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

const WeatherWidget: React.FC = () => {
    const [weatherData, setWeatherData] = useState<WeatherData | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(API_URL);
                setWeatherData(response.data);
                console.log(response.data);
            } catch (error) {
                console.error('Error fetching weather data:', error);
            }
        };

        fetchData();
    }, []);

    const calculatePoolTemperature = (weatherTemperature: number): number => {
        const recommendedTemperature = weatherTemperature + 2;
        return recommendedTemperature;
    };

    if (!weatherData) {
        return <Box sx={{ display: 'flex' }}>
            <img src={ ripple} />
        </Box>

    }

    const weatherTemperature = weatherData.main.temp;
    const poolTemperature = calculatePoolTemperature(weatherTemperature);

    return (
        <div>
            <p>Temperature: <b>{weatherData?.main.temp} °C</b></p>
            <p>Recommended Pool Temperature: <b>{poolTemperature.toFixed(2)} °C</b> </p>
        </div>
    );
};

export default WeatherWidget;
