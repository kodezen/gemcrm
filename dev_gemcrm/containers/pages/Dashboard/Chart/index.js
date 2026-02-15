import React, { useEffect, useMemo, useState } from 'react';
import { __ } from '@wordpress/i18n';
import {
	Box,
	Button,
	Circle,
	Flex,
	Text,
	Span,
} from '@chakra-ui/react';
import {
	Area,
	AreaChart,
	CartesianGrid,
	Tooltip,
	XAxis,
	YAxis,
	ResponsiveContainer,
	Legend,
} from 'recharts';
import Select from 'react-select';
import Preloader from '@Components/Loader/Preloader';

const Chart = ({ graphData, loading, onDateChange }) => {
	const [selectedOption, setSelectedOption] = useState({ label: 'All Time', value: 'all' });

	const options = [
		{ label: 'All Time', value: 'all' },
		{ label: 'Last 7 Days', value: 7 },
		{ label: 'Last 10 Days', value: 10 },
		{ label: 'Last 15 Days', value: 15 },
		{ label: 'Last 20 Days', value: 20 },
		{ label: 'Last 25 Days', value: 25 },
		{ label: 'Last 30 Days', value: 30 },
	];

	const handleDateChange = (option) => {
		setSelectedOption(option);
		if (onDateChange) onDateChange(option.value);
	};

	const renderCustomLegend = () => (
		<Flex flexDirection="column" paddingLeft={8}>
			<Flex justifyContent="space-between" alignItems="center">
				<Button
					className="gemcrm-title"
					variant='plain'
					display='flex'
					gap='8px'
					alignItems='center'
				>
					<Text m={0} fontSize={'md'} fontWeight={'400'} >{__('Email Sending Starts', 'gemcrm')}</Text>
					<Span className='gemcrm-icon--cancel' color='#000' fontSize='8px' />
				</Button>
				<Select
					value={selectedOption}
					onChange={handleDateChange}
					options={options}
					isSearchable={false}
					isMulti={false}
					styles={{
						control: (base, state) => ({
							...base,
							minWidth: 100,
							background: '#E3E7FF',
							border: 'none',
							boxShadow: 'none',
							outline: 'none',
							padding: '0px',
							cursor: 'pointer',
							'&:hover': {
								border: 'none',
							},
						}),
						singleValue: (base) => ({
							...base,
							fontSize: 12,
							color: 'var(--gemcrm-primary-color)',
							marginRight: 2,

						}),
						indicatorSeparator: () => null,
						dropdownIndicator: (base) => ({ ...base, fontSize: 10, color: 'var(--gemcrm-primary-color)' }),
						indicatorsContainer: (base) => ({ ...base }),
					}}
				/>
			</Flex>
			<Flex alignItems="center" justifyContent="center" gap='8px' mt={2}>
				<Flex gap={1} alignItems='center'>
					<Circle size="8px" background="#9F8FEF" />
					<Text fontSize="0.625rem" color="var(--gemcrm-warn-muted)">
						{__('By Date', 'gemcrm')}
					</Text>
				</Flex>
				<Flex gap={1} alignItems='center'>
					<Circle size="8px" background="#4BCE97" />
					<Text fontSize="0.625rem" color="var(--gemcrm-warn-muted)">
						{__('Cumulative', 'gemcrm')}
					</Text>
				</Flex>
			</Flex>
		</Flex>
	);

	const chartData = graphData?.map(item => ({
		date: item.date_string,
		submissions: Number(item.total),
	}));

	return (
		<Box
			width={{ base: '100%', lg: "70%", xl: '75%' }}
			background="#FFF"
			boxShadow="0 0 1px 0 rgba(20,26,36,0.2), 0 1px 2px 0 rgba(20,26,36,0.1)"
			padding={6}
			borderRadius="4px"
		>
			<ResponsiveContainer width="100%" minHeight={'300px'}>
				<AreaChart data={chartData}>
					<Legend content={renderCustomLegend} verticalAlign="top" />

					<defs>
						<linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
							<stop offset="0%" stopColor="rgba(75, 130, 248, 0.4)" />
							<stop offset="100%" stopColor="rgba(75, 130, 248, 0)" />
						</linearGradient>
					</defs>

					<XAxis
						dataKey="date"
						tick={{ fontSize: 10, fill: 'var(--gemcrm-warn-muted)' }}
						dy={10}
					/>
					<YAxis
						tick={{ fontSize: 10, fill: 'var(--gemcrm-warn-muted)' }}
					/>
					<CartesianGrid vertical={false} horizontal stroke="var(--gemcrm-secondary)" strokeWidth={0.2} />
					<Tooltip
						contentStyle={{
							backgroundColor: '#FFF',
							borderRadius: '8px',
							border: 'none',
							boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
							padding: '8px 12px',
						}}
						labelStyle={{
							color: '#01040bff',
							fontSize: '16px',
							fontWeight: 500,
							marginBottom: '4px',
						}}
						itemStyle={{
							color: '#0c0b0bff',
							fontSize: '14px',
						}}
						cursor={{
							stroke: '#CBD5E1',
							strokeDasharray: '3 3',
						}}
					/>
					<Area
						type="linear"
						dataKey="byDate"
						stroke="none"
						fill="url(#byDateFill)"
						activeDot={false}
					/>
					<Area
						type="linear"
						dataKey="submissions"
						stroke='var(--gemcrm-primary-color)'
						fillOpacity={1}
						fill="url(#colorUv)"
						dot={{ r: 4 }}
						activeDot={{ r: 6 }}
					/>
				</AreaChart>
			</ResponsiveContainer>
			{loading && <Preloader />}
		</Box>
	);
};

export default Chart;
