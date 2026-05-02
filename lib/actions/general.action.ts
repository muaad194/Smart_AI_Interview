'use server'

import { feedbackSchema } from "@/constants";
import { db } from "@/firebase/admin";
import { generateObject, generateText } from "ai";
import { google } from "@ai-sdk/google";


export async function getInterviewsByUserId(userId: string): Promise<Interview[] | null> {

    const interviews = await db.collection('interviews')
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .get();

    const feedbacks = await db.collection('feedback')
    .where('userId', '==', userId)
    .get();

    const takenInterviewIds = feedbacks.docs.map(doc => doc.data().interviewId);
    const createdInterviewIds = new Set(interviews.docs.map(doc => doc.id));
    const toFetchIds = [...new Set(takenInterviewIds)].filter(id => !createdInterviewIds.has(id));

    let takenInterviews: any[] = [];
    if (toFetchIds.length > 0) {
        const interviewDocs = await Promise.all(toFetchIds.map(id => db.collection('interviews').doc(id).get()));
        takenInterviews = interviewDocs.filter(doc => doc.exists).map(doc => ({
            id: doc.id,
            ...doc.data(),
        }));
    }

    const allInterviews = [
        ...interviews.docs.map(doc => ({
            id: doc.id,
            ...doc.data(),
        })),
        ...takenInterviews
    ];

    allInterviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return allInterviews as Interview[];

}

export async function getLatestInterviews(params: GetLatestInterviewsParams): Promise<Interview[] | null> {

    const {userId, limit = 20} = params;

    const interviews = await db.collection('interviews')
    .orderBy('createdAt', 'desc')
    .where('finalized', '==', true)
    .where('userId', '!=', userId)
    .limit(limit)
    .get();

    return interviews.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
    })) as Interview[];

}


export async function getInterviewById(id: string): Promise<Interview | null> {

    const interview = await db
    .collection('interviews')
    .doc(id)
    .get();

    return interview.data() as Interview | null ;

}


export async function createFeedback(params: CreateFeedbackParams) {
  const { interviewId, userId, transcript, feedbackId, vocalTone, confidenceScore } = params;

  console.log("Starting feedback generation for interview:", interviewId);

  try {
    const formattedTranscript = transcript
      .map((sentence: { role: string; content: string }) => (
        `- ${sentence.role}: ${sentence.content}\n`
      ))
      .join("");

    console.log("Transcript formatted. Calling Google AI...");

    const { object: feedbackData } = await generateObject({
      model: google("gemini-2.5-flash"),
      schema: feedbackSchema,
      prompt: `
        You are an expert Interview Coach. Your task is to evaluate the candidate based on the following transcript.
        
        Transcript:
        ${formattedTranscript}

        ${
          vocalTone && confidenceScore
            ? `In addition to the transcript, you are provided with vocal metrics: Tone: ${vocalTone} and Confidence Score: ${confidenceScore}/10. 
        Use these metrics to provide a deeper analysis. If the tone is 'Hesitant' or 'Nervous', suggest specific ways to improve speech delivery and body language. If 'Confident', praise the candidate but ensure their technical answers match that confidence. Incorporate this into the 'finalAssessment' and 'categoryScores' (specifically under 'Confidence and Clarity').`
            : `Analyze the transcript to infer vocal metrics such as Tone and a Confidence Score. Use these inferred metrics to provide a deeper analysis. If the tone seems 'Hesitant' or 'Nervous' (e.g., lots of short phrasing or filler words), suggest specific ways to improve speech delivery and body language. If 'Confident', praise the candidate but ensure their technical answers match that confidence. Incorporate this into the 'finalAssessment' and 'categoryScores' (specifically under 'Confidence and Clarity').`
        }

        Return a JSON object matching this schema. DO NOT use markdown like asterisks (**):
        {
          "totalScore": number (0-100),
          "vocalTone": string (e.g., 'Confident', 'Hesitant', 'Nervous'),
          "confidenceScore": number (0-10),
          "categoryScores": [
            { "name": "Communication Skills", "score": number, "comment": string },
            { "name": "Technical Knowledge", "score": number, "comment": string },
            { "name": "Problem Solving", "score": number, "comment": string },
            { "name": "Cultural Fit", "score": number, "comment": string },
            { "name": "Confidence and Clarity", "score": number, "comment": string }
          ],
          "strengths": string[],
          "areasForImprovement": string[],
          "finalAssessment": string
        }
      `,
    });

    console.log("AI response received.");

    const feedback = {
      interviewId,
      userId,
      totalScore: feedbackData.totalScore,
      vocalTone: vocalTone || feedbackData.vocalTone,
      confidenceScore: confidenceScore || feedbackData.confidenceScore,
      categoryScores: feedbackData.categoryScores,
      strengths: feedbackData.strengths,
      areasForImprovement: feedbackData.areasForImprovement,
      finalAssessment: feedbackData.finalAssessment,
      createdAt: new Date().toISOString(),
    };

    console.log("Saving to Firestore collection 'feedback'...");

    let feedbackRef;
    if (feedbackId) {
      feedbackRef = db.collection("feedback").doc(feedbackId);
    } else {
      const existingQuery = await db.collection("feedback")
        .where("interviewId", "==", interviewId)
        .where("userId", "==", userId)
        .limit(1)
        .get();
        
      if (!existingQuery.empty) {
        feedbackRef = db.collection("feedback").doc(existingQuery.docs[0].id);
      } else {
        feedbackRef = db.collection("feedback").doc();
      }
    }


     await feedbackRef.set(feedback);
    console.log("Feedback saved successfully with ID:", feedbackRef.id);

    return { success: true, feedbackId: feedbackRef.id };
  } catch (error) {
    console.error("Error in createFeedback:", error);
    return { success: false, error: String(error) };
  }
}


export async function getFeedbackByInterviewId(
  params: GetFeedbackByInterviewIdParams
): Promise<Feedback | null> {
  const { interviewId, userId } = params;

  const querySnapshot = await db
    .collection("feedback")
    .where("interviewId", "==", interviewId)
    .where("userId", "==", userId)
    .limit(1)
    .get();

  if (querySnapshot.empty) return null;

  const feedbackDoc = querySnapshot.docs[0];
  return { id: feedbackDoc.id, ...feedbackDoc.data() } as Feedback;
}
