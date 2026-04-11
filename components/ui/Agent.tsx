'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { vapi } from '@/lib/vapi.sdk';
import { interviewer } from '@/constants'
import { createFeedback } from '@/lib/actions/general.action';
import { BrainCircuit } from 'lucide-react';

interface AgentProps {
  userName: string;
  userId: string;
  userImageUrl?: string;
  type: string;
  interviewId?: string;
  questions?: string[];
}

enum CallStatus {
  INACTIVE = "INACTIVE",
  CONNECTING = "CONNECTING",
  ACTIVE = "ACTIVE",
  FINISHED = "FINISHED",
}

interface SavedMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

const Agent = ({ userName, userId, userImageUrl, type, questions, interviewId }: AgentProps) => {

  const router = useRouter();
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [messages, setMessages] = useState<SavedMessage[]>([]);

  useEffect(() => {

    const onCallStart = () => setCallStatus(CallStatus.ACTIVE);
    const onCallEnd = () => setCallStatus(CallStatus.FINISHED);


    const onMessage = (message: Message) => {
      if ((message.type === 'transcript' && message.transcriptType === 'final')) {
        const newMessage = { role: message.role, content: message.transcript }

        setMessages((prev) => [...prev, newMessage]);
      };
    };

    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);

    const onError = (error: any) => {
      // Ignore routine call-end messages that Vapi sometimes reports as errors
      const errorMsg = error?.error?.msg || error?.message || "";
      if (errorMsg.includes("Meeting has ended") || errorMsg.includes("ejected")) return;

      console.error("Error:", error);
    };


    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);
    vapi.on('message', onMessage);
    vapi.on('speech-start', onSpeechStart);
    vapi.on('speech-end', onSpeechEnd);
    vapi.on('error', onError);

    return () => {

      vapi.off('call-start', onCallStart);
      vapi.off('call-end', onCallEnd);
      vapi.off('message', onMessage);
      vapi.off('speech-start', onSpeechStart);
      vapi.off('speech-end', onSpeechEnd);
      vapi.off('error', onError);

    }


  }, []);

  const handleGenerateFeedback = async (messages: SavedMessage[]) => {

    const { success, feedbackId: id, error } = await createFeedback({
      interviewId: interviewId!,
      userId: userId!,
      transcript: messages,
    });

    if (success && id) {
      router.push(`/interview/${interviewId}/feedback`);
    } else {
      console.error('Failed to create feedback:', error);
      router.push('/');
    }
  }

  useEffect(() => {
    if (callStatus === CallStatus.FINISHED) {
      if (type === 'generate') {
        router.push('/');
      } else {
        // Only generate feedback if we have transcript messages
        if (messages.length > 0) {
          handleGenerateFeedback(messages);
        }
      }
    }


  }, [messages, callStatus, type, userId]);

  const handleCall = async () => {
    setCallStatus(CallStatus.CONNECTING);

    if (type === 'generate') {
      await vapi.start(process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID!, {

        variableValues: {
          username: userName,
          userid: userId,

        }

      });
    } else {
      let formattedQuestions = '';

      if (questions) {
        formattedQuestions = questions.map((question) => `- ${question}`).join('\n');
      }

      await vapi.start(interviewer, {

        variableValues: {
          questions: formattedQuestions,
          username: userName,
          userid: userId,

          interviewId: interviewId,

        }

      });
    }


  }
  const handleDisconect = async () => {
    vapi.stop();
    setCallStatus(CallStatus.FINISHED);
  }


  const latestMessage = messages[messages.length - 1]?.content;
  const isCallInactiveOrFinished = callStatus === CallStatus.INACTIVE || callStatus === CallStatus.FINISHED;


  return (
    <>
      <div className="call-view">
        <div className="card-interviewer">
          <div className="avatar">
            <BrainCircuit size={80} className="text-primary-foreground" />
            {isSpeaking && <span className="animate-speak" />}
          </div>
          <h3>AI Interviewer</h3>
        </div>
        <div className="card-border">
          <div className="card-content flex flex-col items-center gap-4">
            {userImageUrl ? (
              <Image src={userImageUrl} alt="user avatar" width={200} height={200} className="rounded-full object-cover w-[200px] h-[200px]" />
            ) : (
              <Image src="/user-avatar.png" alt="default avatar" width={200} height={200} className="rounded-full object-cover w-[200px] h-[200px]" />
            )}
            <h3>{userName}</h3>
          </div>
        </div>
      </div>

      {messages.length > 0 && (
        <div className="transcript-border">
          <div className="transcript">
            <p key={latestMessage} className={cn('transition-opacity duration-500 opacity-0', 'animate-fadeIn',
              'opacity-100')}>{latestMessage}</p>
          </div>
        </div>
      )}

      <div className="w-full flex  justify-center ">

        {callStatus !== CallStatus.ACTIVE ? (
          <button className="relative btn-call" onClick={handleCall}>
            <span className={cn('absolute animate-ping rounded-full opacity-75', callStatus !== CallStatus.CONNECTING && 'hidden')}
            />
            <span>
              {isCallInactiveOrFinished ? ' Call' : '...'}
            </span>
          </button>
        ) : (
          <button className="btn-disconnect" onClick={handleDisconect}>
            End
          </button>
        )}

      </div>
    </>
  )
}

export default Agent