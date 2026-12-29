module.exports = ({ env }) => ({
  'users-permissions': {
    config: {
      jwt: {
        expiresIn: '7d',
      },
      // Custom user fields that may be set at sign-up. NOTE: app_role is
      // deliberately NOT listed, so nobody can register themselves as admin.
      register: {
        allowedFields: ['full_name'],
      },
    },
  },
  upload: {
    config: {
      // Local provider by default for a runnable prototype.
      sizeLimit: 10 * 1024 * 1024, // 10MB
    },
  },
});
