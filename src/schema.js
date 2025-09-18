const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type User {
    id: String!
    email: String!
    name: String
    createdAt: String!
    updatedAt: String!
    posts: [Post!]!
  }

  type Post {
    id: String!
    title: String!
    content: String
    published: Boolean!
    author: User!
    authorId: String!
    createdAt: String!
    updatedAt: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  input RegisterInput {
    email: String!
    password: String!
    name: String
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input CreatePostInput {
    title: String!
    content: String
    published: Boolean = false
  }

  input UpdatePostInput {
    title: String
    content: String
    published: Boolean
  }

  input UpdateUserInput {
    name: String
    email: String
  }

  type Query {
    # User queries
    me: User
    users: [User!]!
    user(id: String!): User

    # Post queries
    posts: [Post!]!
    post(id: String!): Post
    myPosts: [Post!]!
  }

  type Mutation {
    # Authentication
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!

    # User mutations
    updateUser(input: UpdateUserInput!): User!
    deleteUser: Boolean!

    # Post mutations
    createPost(input: CreatePostInput!): Post!
    updatePost(id: String!, input: UpdatePostInput!): Post!
    deletePost(id: String!): Boolean!
  }
`;

module.exports = { typeDefs };