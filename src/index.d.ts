export type taskType = {
  id: string;
  task_title: string;
  task_description: string;
  start_date: string | Date;
  end_date: string | Date;
  is_completed: boolean;
  task_priority: "High" | "Low";
  activity_status: "Not Started" | "In Progress" | "Completed";
  is_public: boolean;
  completion_per: number;
  is_deleted: boolean;
  completed_at?: Date | string | null;
  deleted_at?: Date | string | null;
  dependencies?: string[] | null;
  assign_to: Array<{id: string; avatar_url: string; user_name: string}>;
};

export type meetingType = {
  id: string;
  title: string;
  description: string;
  date_time: string;
  venue: string;
  is_deleted: boolean;
  is_completed: boolean;
  priority: string;
  deleted_at?: Date | string | null;
  invite: Array<{id: string; avatar_url: string; user_name: string}>;
};

export type noteType = {
  id: string;
  title: string;
  text_data: string | Record<string, unknown>;
  updated_at: Date | string;
  is_deleted: boolean;
  deleted_at?: Date | string | null;
};

export type SubTask = {
  id: string;
  task_id?: string;
  sub_task_title: string;
  task_description: string;
  end_date: Date | string;
  is_completed: boolean;
  priority: string;
};

export type UserProfile = {
  id: string;
  name: string;
  user_name: string;
  user_email?: string;
  user_DOB?: string | null;
  createdAt?: string | null;
  avatar_url: string;
};

export type chatType = {
  id: string;
  created_by: string;
  created_at: Date | string;
  reciever: string;
  status: "pending" | "friends" | "blocked";
};

export type MessageContent = string | { text?: string } | Record<string, unknown>;

export type messgType = {
  id: string;
  chat_id: string;
  created_at: Date | string;
  edited_at?: Date | string | null;
  sender_id: string;
  content: MessageContent;
  type: "text" | "image" | "task" | "meeting";
};

export type FriendInfo = {
  id: string;
  chat_id: string;
  name: string;
  user_name?: string;
  avatar_url: string;
  status: chatType["status"];
  created_by: string;
  last_message?: string;
  last_message_at?: string | null;
};