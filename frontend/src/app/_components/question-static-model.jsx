"use client";

import { useEffect, useState } from "react";
import { getStaticFAQs } from "@/actions/chat-action";

export default function QuestionModelStatic({ type, onSendMessage }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadQuestions = async () => {
      if (!type) return setQuestions([]);
      setLoading(true);
      try {
        const res = await getStaticFAQs();
        if (res.ok)
          setQuestions(res.data.map((q) => ({ id: q.id, question: q.question })));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadQuestions();
  }, [type]);

  if (!type) return null;

  const handleClickQuestion = async (question) => {
    if (onSendMessage) {
      onSendMessage(question, "static");
    }
  };

  return (
    <div className="p-3 bg-gray-50 rounded-md mt-2 shadow-inner max-h-[9rem] overflow-y-auto">
      {loading ? (
        <p className="text-gray-400 text-sm">Đang tải câu hỏi...</p>
      ) : questions.length === 0 ? (
        <p className="text-gray-400 text-sm">Chưa có câu hỏi nào.</p>
      ) : (
        <div className="flex flex-col gap-2">
          {questions.map((q) => (
            <button
              key={q.id}
              onClick={() => handleClickQuestion(q.question)}
              className="w-full p-2 text-sm bg-white border border-blue-200 rounded-xl text-blue-700 
                         hover:bg-blue-50 hover:border-blue-400 transition shadow-sm text-left"
            >
              {q.question}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
