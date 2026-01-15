import React from 'react';
import Svg, { Polyline } from 'react-native-svg';
import { Colors } from '../constants/Theme';

const LineGraph = ({ data, color, width = 80, height = 30 }) => {
    if (!data || data.length === 0) return null;

    // Map 0-1 data points to SVG coordinates
    // X: evenly spaced
    // Y: 0 -> height, 1 -> 0 (SVG y is top-down)
    const points = data
        .map((val, index) => {
            const x = (index / (data.length - 1)) * width;
            const y = val === 1 ? 5 : height - 5; // Add padding
            return `${x},${y}`;
        })
        .join(' ');

    return (
        <Svg width={width} height={height}>
            <Polyline
                points={points}
                fill="none"
                stroke={color}
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </Svg>
    );
};

export default LineGraph;
