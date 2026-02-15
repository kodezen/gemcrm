import React, { useEffect } from 'react'
import EmailCard from './EmailCard'
import { Button, Flex, Span } from '@chakra-ui/react'
import { primaryBtn } from '../../../../../../assets/chakra'
import { Link } from 'react-router-dom'
import { admin_url, useQuery } from '@Utils/helper'
import { useDispatch, useSelector } from 'react-redux'
import { fetchSequenceCampaigns } from '@Redux/Slices/SequenceSlice/SequenceSlice'

export const EmailCards = ({ id }) => {
    const dispatch = useDispatch();
    const query = useQuery();
    const queryId = query.get('id')
    const { campaigns: emailSequences, campaigns_total: total } = useSelector(state => state.emailSequences);

    useEffect(() => {
        if (total === 0) {
            dispatch(fetchSequenceCampaigns({ id: queryId }))
        }
    }, [total])
    return (
        <React.Fragment>
            <Flex
                flexDirection={'column'}
                justify={'center'}
                alignItems={'center'}
                gap={'20px'}
                width={'100%'}
            >
                <EmailCard />
                <Flex
                    justify={'center'}
                    alignItems={'center'}
                >
                    <Link
                        to={`${admin_url}admin.php?page=gemcrm-campaigns&path=email-sequences&sub=campaign&sequence_id=${id}&action=new`}
                    >
                        <Button {...primaryBtn}>
                            <Span className='gemcrm-icon gemcrm-icon--plus' />
                            {total === 0 ? 'Create First Sequence Campaign' : 'Create New Sequence Campaign'}
                        </Button>
                    </Link>
                </Flex>

            </Flex>
        </React.Fragment>
    )
}