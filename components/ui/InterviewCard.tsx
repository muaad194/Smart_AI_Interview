import React from 'react'
import dayjs from 'dayjs'
import Image from 'next/image'
import { getRandomInterviewCover } from '@/lib/utils'
import { Button } from './button'
import Link from 'next/link'
import DisplayTechIcon from './DisplayTechIcon'
import { getFeedbackByInterviewId } from '@/lib/actions/general.action'

export interface InterviewCardProps {
    id: string;
    role: string;
    level: string;
    questions: string[];
    techstack: string[];
    createdAt: string;
    userId: string;
    type: string;
    finalized: boolean;
}

const InterviewCard = async (props: InterviewCardProps) => {
    const feadback = props.userId && props.id 
    ? await getFeedbackByInterviewId({interviewId: props.id, userId: props.userId}) 
    : null;
    const normalizedType = !props.type ? 'Mixed' : /mix/gi.test(props.type) ? 'Mixed' : props.type;
    const formattedDate = dayjs(feadback?.createdAt || props.createdAt || Date.now()).format('MMM D, YYYY');

    return (
        <div className="card-border w-[360px] max-sm:w-full min-h-96">

            <div className="card-interview">
                <div>
                    <div className="absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg bg-light-600">
                        <p className="badge-text">{normalizedType}</p>
                    </div>

                    <Image src={getRandomInterviewCover()} alt="cover image" width={90} height={90} className="rounded-full object-cover size-[90px]" />
                    <h3 className="mt-5 capitalize">{props.role} Interview</h3>
                </div>
                <div className="flex flex-row gap-5 mt-3">  
                    <div className="flex flex-row gap-2">
                        <Image src="/icons/calendar.svg" alt="calendar" width={20} height={20} />
                        <p>{formattedDate}</p>
                    </div>
                    <div className="flex flex-row gap-2">
                        <Image src="/icons/star.svg" alt="star" width={20} height={20} />
                        <p>{feadback?.totalScore || '---'} / 100</p>
                    </div> 
                </div>
                  <p className="line-clamp-2 mt-3">
                      {feadback?.finalAssessment || 'You haven\'t taken this interview yet, Take it now to improve your skills'}    
                    </p>

                
                <div className="flex flex-row justify-between">
                   <DisplayTechIcon techStack={props.techstack} />
                    
                    <Button className="btn-primary" >
                        <Link href={feadback 
                                     ? `/interview/${props.id}/feedback`
                                    : `/interview/${props.id}`}>
                        {feadback ? 'Check Feedback' : 'View Interview'}
                        </Link>
                    </Button>
                </div>
                </div>


        </div>
    )
}

export default InterviewCard