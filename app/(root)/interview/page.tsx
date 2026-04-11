import React from 'react'
import { redirect } from 'next/navigation'
import Agent from '@/components/ui/Agent'
import { getCurrentUser } from '@/lib/actions/auth.action'

const InterviewPage = async () => {
    const user = await getCurrentUser()

    if (!user) redirect('/sign-in')

  return (
    <>
      <h3>interview Genration</h3>

      <Agent 
        userName={user.name!} 
        userId={user.id!}
        userImageUrl={user.imageUrl}
        type="generate" 
      />
    </>
  )
}

export default InterviewPage