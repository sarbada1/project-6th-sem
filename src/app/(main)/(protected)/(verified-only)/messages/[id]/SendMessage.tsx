"use client";

import { getConversation, sendMessage } from "@/actions/messageActions";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getInitials } from "@/utils/utils";
import { useEffect, useRef, useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import ReportButton from "@/_components/ReportButon";

export default function EnhancedChat({
  tripId,
  userId: otherUserId,
  currUser,
  userDetails,
}: {
  tripId: string;
  userId: string;
  currUser: User;
  userDetails: UserById;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [autoScrollEnabled, setAutoScrollEnabled] = useState(true);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  async function loadMessages() {
    setIsLoading(true);
    try {
      const data = await getConversation(tripId, otherUserId);
      if (data.length !== messages.length) {
        setMessages(data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load messages. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setIsSending(true);
    try {
      await sendMessage(tripId, otherUserId, newMessage);
      setNewMessage("");
      await loadMessages();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  }

  function handleScroll() {
    const el = scrollAreaRef.current;
    if (el) {
      const { scrollTop, scrollHeight, clientHeight } = el;
      if (scrollHeight - (scrollTop + clientHeight) < 50) {
        setAutoScrollEnabled(true);
      } else {
        setAutoScrollEnabled(false);
      }
    }
  }

  useEffect(() => {
    loadMessages();
    const interval = setInterval(loadMessages, 2000);
    return () => clearInterval(interval);
  }, [tripId]);

  useEffect(() => {
    if (autoScrollEnabled && messages.length > 0) {
      requestAnimationFrame(() => {
        if (scrollAreaRef.current) {
          scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
        }
      });
    }
  }, [messages, autoScrollEnabled]);

  return (
    <Card className="w-full max-w-2xl mx-auto overflow-hidden">
      <CardHeader>
        <CardTitle>
          <div className="flex justify-between items-center">
            <span>Chat with: {userDetails?.name}</span>
            <ReportButton reportee={userDetails?.id || ""} />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="overflow">
        <div
          ref={scrollAreaRef}
          onScroll={handleScroll}
          className="h-[500px] overflow-auto pr-4"
        >
          {isLoading && messages.length === 0 ? (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.senderId === currUser?.id
                    ? "justify-end"
                    : "justify-start"
                } mb-4`}
              >
                <div
                  className={`flex ${
                    message.senderId === currUser?.id
                      ? "flex-row-reverse"
                      : "flex-row"
                  } items-start max-w-[70%]`}
                >
                  <Avatar className="w-8 h-8">
                    <AvatarImage
                      src={message.sender.picture || ""}
                      alt={message.sender.name}
                    />
                    <AvatarFallback>
                      {getInitials(message.sender.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div
                    className={`mx-2 p-3 rounded-lg ${
                      message.senderId === currUser?.id
                        ? "bg-blue-500 text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <span className="text-xs mt-1 block opacity-75">
                      {new Date(message.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
      <CardFooter>
        <form onSubmit={handleSubmit} className="flex w-full gap-2">
          <Input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type message..."
            className="flex-1"
          />
          <Button type="submit" disabled={isSending}>
            {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send"}
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}
