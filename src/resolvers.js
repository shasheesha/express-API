const { 
  generateToken, 
  hashPassword, 
  comparePassword, 
  requireAuth 
} = require('./auth');

const resolvers = {
  Query: {
    // User queries
    me: async (parent, args, { user }) => {
      return requireAuth(user);
    },

    users: async (parent, args, { prisma, user }) => {
      requireAuth(user);
      return prisma.user.findMany({
        include: { posts: true }
      });
    },

    user: async (parent, { id }, { prisma, user }) => {
      requireAuth(user);
      const foundUser = await prisma.user.findUnique({
        where: { id },
        include: { posts: true }
      });
      
      if (!foundUser) {
        throw new Error('User not found');
      }
      
      return foundUser;
    },

    // Post queries
    posts: async (parent, args, { prisma }) => {
      return prisma.post.findMany({
        where: { published: true },
        include: { author: true },
        orderBy: { createdAt: 'desc' }
      });
    },

    post: async (parent, { id }, { prisma }) => {
      const post = await prisma.post.findUnique({
        where: { id },
        include: { author: true }
      });
      
      if (!post) {
        throw new Error('Post not found');
      }
      
      return post;
    },

    myPosts: async (parent, args, { prisma, user }) => {
      const authenticatedUser = requireAuth(user);
      return prisma.post.findMany({
        where: { authorId: authenticatedUser.id },
        include: { author: true },
        orderBy: { createdAt: 'desc' }
      });
    }
  },

  Mutation: {
    // Authentication mutations
    register: async (parent, { input }, { prisma }) => {
      const { email, password, name } = input;

      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Validate password
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
      }

      // Hash password
      const hashedPassword = await hashPassword(password);

      // Create user
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name
        },
        include: { posts: true }
      });

      // Generate token
      const token = generateToken(user.id);

      return {
        token,
        user
      };
    },

    login: async (parent, { input }, { prisma }) => {
      const { email, password } = input;

      // Find user
      const user = await prisma.user.findUnique({
        where: { email },
        include: { posts: true }
      });

      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Check password
      const isValidPassword = await comparePassword(password, user.password);
      if (!isValidPassword) {
        throw new Error('Invalid email or password');
      }

      // Generate token
      const token = generateToken(user.id);

      return {
        token,
        user
      };
    },

    // User mutations
    updateUser: async (parent, { input }, { prisma, user }) => {
      const authenticatedUser = requireAuth(user);
      
      const updatedUser = await prisma.user.update({
        where: { id: authenticatedUser.id },
        data: input,
        include: { posts: true }
      });

      return updatedUser;
    },

    deleteUser: async (parent, args, { prisma, user }) => {
      const authenticatedUser = requireAuth(user);
      
      await prisma.user.delete({
        where: { id: authenticatedUser.id }
      });

      return true;
    },

    // Post mutations
    createPost: async (parent, { input }, { prisma, user }) => {
      const authenticatedUser = requireAuth(user);
      
      const post = await prisma.post.create({
        data: {
          ...input,
          authorId: authenticatedUser.id
        },
        include: { author: true }
      });

      return post;
    },

    updatePost: async (parent, { id, input }, { prisma, user }) => {
      const authenticatedUser = requireAuth(user);
      
      // Check if post exists and belongs to user
      const existingPost = await prisma.post.findUnique({
        where: { id }
      });

      if (!existingPost) {
        throw new Error('Post not found');
      }

      if (existingPost.authorId !== authenticatedUser.id) {
        throw new Error('Not authorized to update this post');
      }

      const updatedPost = await prisma.post.update({
        where: { id },
        data: input,
        include: { author: true }
      });

      return updatedPost;
    },

    deletePost: async (parent, { id }, { prisma, user }) => {
      const authenticatedUser = requireAuth(user);
      
      // Check if post exists and belongs to user
      const existingPost = await prisma.post.findUnique({
        where: { id }
      });

      if (!existingPost) {
        throw new Error('Post not found');
      }

      if (existingPost.authorId !== authenticatedUser.id) {
        throw new Error('Not authorized to delete this post');
      }

      await prisma.post.delete({
        where: { id }
      });

      return true;
    }
  }
};

module.exports = { resolvers };