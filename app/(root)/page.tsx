import React from 'react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import Image from 'next/image'
import InterviewCard from '@/components/ui/InterviewCard'
import { getCurrentUser } from '@/lib/actions/auth.action'
import { getInterviewsByUserId, getLatestInterviews } from '@/lib/actions/general.action'

export const dynamic = 'force-dynamic';

const Page = async () => {

  const user = await getCurrentUser();

  const [userInterviews, latestInterviews] = await Promise.all([
    getInterviewsByUserId(user?.id!),
    getLatestInterviews({userId: user?.id!}),
  ]) 

  const hasPastInterviews = userInterviews && userInterviews.length > 0;

  const hasUpcomingInterviews = latestInterviews && latestInterviews.length > 0;

  return (
    <>
      <section className="card-cta">

        <div className="flex flex-col gap-6 max-w-lg max-sm:text-center max-sm:items-center w-full">
          <h2 className="text-2xl sm:text-3xl font-bold">Get Interview-Ready With AI-Powered Practice & Feedback</h2>
          <p className="text-base sm:text-lg">Practice on real interview questions & get instant feedback.</p>
          <Button asChild className="btn-primary max-sm:w-full" >
            <Link href="/interview"> Start an Interview</Link>
          </Button>
        </div>
      <Image 
        src="/hero_ai_avatar1.png" 
        alt="robo-dude" 
        width={400} 
        height={400} 
        className='max-sm:hidden object-contain drop-shadow-[0_0_25px_rgba(168,85,247,0.5)] hover:scale-105 transition-transform duration-500' 
      />
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2>Your Interviews</h2>

        <div className="interviews-section">
          {
          hasPastInterviews ? (
            userInterviews?.map((interview) => (
              <InterviewCard key={interview.id} {...interview} currentUserAvatar={user?.imageUrl} currentUserId={user?.id} />

            ))
          ) : (
            <p>You haven't taken any interviews yet.</p>
          )
          }
        </div>
      </section>

      <section className="flex flex-col gap-6 mt-8">
        <h2> Take an Interview </h2>

        <div className="interviews-section">
          {
          hasUpcomingInterviews ? (
            latestInterviews?.map((interview) => (
              <InterviewCard key={interview.id} {...interview} currentUserAvatar={user?.imageUrl} currentUserId={user?.id} hideRetakenBadge={true} />

            ))
          ) : (
            <p>There are no interviews available at the moment.</p>
          )
          }
        </div>
      </section>


    </>
  )
}

export default Page