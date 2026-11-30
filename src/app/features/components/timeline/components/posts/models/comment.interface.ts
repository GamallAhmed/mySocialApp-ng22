export interface CommentUser {
  _id: string;
  name: string;
  username?: string;
  photo?: string;
}

export interface CommentReply {
  _id: string;
  content?: string;
  body?: string;
  image?: string;
  user?: CommentUser;
  commentCreator?: CommentUser;
  author?: CommentUser;
  likes?: string[];
  likesCount?: number;
  createdAt: string;
}

export interface PostComment {
  _id: string;
  content?: string;
  body?: string;
  image?: string;
  post?: string;
  user?: CommentUser;
  commentCreator?: CommentUser;
  author?: CommentUser;
  likes?: string[];
  likesCount?: number;
  repliesCount?: number;
  replies?: CommentReply[];
  createdAt: string;
}