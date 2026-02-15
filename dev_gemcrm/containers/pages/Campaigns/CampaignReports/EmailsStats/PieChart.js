import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { __ } from '@wordpress/i18n';
import { Flex, Box } from '@chakra-ui/react';

export default function ChartAnalytics({ data, campaign }) {
    const COLORS = {
        'Pending': "#F97316",
        "Total Send": "#006BFF",
        'Clicks': "#A2ADB9",
    };

    const safeNumber = (num) => (num > 0 ? num : 0.00001);

    const chartData = [
        // {
        //     name: "Open",
        //     count: safeNumber(Math.round((data?.email_open_rate / 100) * data?.total_mail_sent)),
        //     displayValue: Math.round((data?.email_open_rate / 100) * data?.total_mail_sent) || 0,
        //     percentage: `${data?.email_open_rate || 0}%`
        // },
        {
            name: __("Total Send", "zencrm"),
            count:  100 * (Number(data?.total_mail_sent)) / Number(data?.contact_count),
            displayValue:  100 * (Number(data?.total_mail_sent)) / Number(campaign?.contact_count) + '%' || 0,
            percentage: 100 * (Number(data?.total_mail_sent)) / Number(campaign?.contact_count)  + '%',
        },
        {
            name: __("Pending", "zencrm"),
            count: Math.round( 100 * (Number(data?.pending_count) / Number(campaign?.contact_count) )),
            displayValue: Math.round( 100 * (Number(data?.pending_count) / Number(campaign?.contact_count) ))  + '%' || 0,
            percentage: Math.round( 100 * (Number(data?.pending_count) / Number(campaign?.contact_count) )) + '%'
        },
        // {
        //     name: "Clicks",
        //     count: safeNumber(data?.clicks || 0),
        //     displayValue: data?.clicks || 0,
        //     percentage: data?.total_mail_sent
        //         ? `${Math.round((data.clicks / data.total_mail_sent) * 100)}%`
        //         : "0%"
        // }
    ];

    // Custom Tooltip Component
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const item = payload[0].payload;
            return (
                <Box
                    bg="white"
                    border="1px solid #ddd"
                    borderRadius="md"
                    p={3}
                    boxShadow="md"
                    minW="120px"
                    fontSize="14px"
                >
                    <Box fontWeight="bold" color={COLORS[item.name]} mb={1}>
                        {item.name}
                    </Box>
                    <Box>
                        Value: <strong>{item.displayValue}</strong>
                    </Box>
                    <Box>
                        Percentage: <strong>{item.percentage}</strong>
                    </Box>
                </Box>
            );
        }
        return null;
    };

    return (
        <Flex direction="column" p={6}>
            <Box w="100%" h={{ base: "250px", md: "300px" }}>
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={chartData}
                            dataKey="count"
                            nameKey="name"
                            outerRadius={100}
                            label={({ name, percentage }) => `${name} (${percentage})`}
                        >
                            {chartData.map((item, i) => (
                                <Cell key={i} fill={COLORS[item.name]} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                </ResponsiveContainer>
            </Box>
        </Flex>
    );
}
