import React from 'react'
import dayjs from 'dayjs'
import Image from 'next/image'
import { getRandomInterviewCover } from '@/lib/utils'
import { Button } from './button'
import Link from 'next/link'
import DisplayTechIcon from './DisplayTechIcon'
import { getFeedbackByInterviewId } from '@/lib/actions/general.action'
import { User, RefreshCcw } from 'lucide-react'
import { db } from '@/firebase/admin'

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
    currentUserAvatar?: string | null;
    currentUserId?: string;
    hideRetakenBadge?: boolean;
}

const InterviewCard = async (props: InterviewCardProps) => {
    const targetUserId = props.currentUserId || props.userId;
    const feadback = targetUserId && props.id 
    ? await getFeedbackByInterviewId({interviewId: props.id, userId: targetUserId}) 
    : null;
    const normalizedType = !props.type ? 'Mixed' : /mix/gi.test(props.type) ? 'Mixed' : props.type;
    const formattedDate = dayjs(feadback?.createdAt || props.createdAt || Date.now()).format('MMM D, YYYY');

    const isRetaken = !props.hideRetakenBadge && props.currentUserId && props.userId !== props.currentUserId;

    const creatorDoc = await db.collection('users').doc(props.userId).get();
    const creatorAvatar = creatorDoc.data()?.imageUrl || null;

    return (
        <div className="card-border w-[360px] max-sm:w-full min-h-96 relative">

            <div className="card-interview">
                <div>
                    <div className="absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg bg-light-600">
                        <p className="badge-text">{normalizedType}</p>
                    </div>

                    {creatorAvatar ? (
                        <Image src={creatorAvatar} alt="user avatar" width={90} height={90} className="rounded-full object-cover size-[90px]" />
                    ) : (
                        <div className="rounded-full bg-dark-200 size-[90px] flex items-center justify-center border border-gray-600">
                            <User size={40} className="text-gray-400" />
                        </div>
                    )}
                    <h3 className="mt-5 capitalize">{props.role} Interview</h3>
                    {isRetaken && (
                        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 backdrop-blur-md shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                            <RefreshCcw size={12} className="text-emerald-400" />
                            <span className="text-emerald-400 text-[10px] font-bold tracking-widest uppercase">Retaken</span>
                        </div>
                    )}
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