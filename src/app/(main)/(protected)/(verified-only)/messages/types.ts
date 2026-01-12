type Message = {
  id: string;
  senderId: string;
  receiverId: string;
  tripId: string;
  content: string;
  createdAt: Date;
  sender: {
    name: string;
    picture: string | null;
  };
};
