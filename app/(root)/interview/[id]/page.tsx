import React from 'react'
import { getInterviewById } from '@/lib/actions/general.action';
import { redirect } from 'next/navigation';
import { getRandomInterviewCover } from '@/lib/utils';
import Image from 'next/image';
import DisplayTechIcon from '@/components/ui/DisplayTechIcon';
import Agent from '@/components/ui/Agent';
import { getCurrentUser } from '@/lib/actions/auth.action';

const Page = async ({ params }: RouteParams) => {

  const { id } = await params;

  const user = await getCurrentUser();

  const interview = await getInterviewById(id);

  if (!interview) redirect('/');

  return (
    <>

      <div className="flex flex-row gap-4 justify-between" >
        <div className="flex flex-row gap-4 items-center max-sm:flex-col">
          <div className="flex flex-row gap-4 items-center">
            <Image src={getRandomInterviewCover()} alt="cover-image" width={40} height={40} className="rounded-full 
            object-cover size-[40px]" />
            <h3 className="capitalize">{interview.role} Interview</h3>
          </div>
          <DisplayTechIcon techStack={interview.techstack} />
        </div>
        <p className="bg-dark-200 px-4 py-2 rounded-lg h-fit capitalize">{interview.type}</p>
      </div>
      <div className="flex flex-col gap-6 items-center">
        <Agent 
          userName={user?.name!} 
          userId={user?.id!}
          userImageUrl={user?.imageUrl}
          type="interview" 
          interviewId={id}
          questions={interview.questions}
        />
      </div>

    </>
  )
}

export default Page