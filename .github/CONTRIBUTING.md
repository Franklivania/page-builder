# Contributing to Andromedia Webapp

Thank you for your interest in contributing to Andromedia Webapp! This document provides guidelines and instructions for contributing to the project.

## Table of Contents

- [Code Structure](#code-structure)
- [Package Management](#package-management)
- [Branching Strategy](#branching-strategy)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Development Setup](#development-setup)

## Code Structure

The project follows a monorepo structure with the following key directories:

- `/packages/shared`: Contains shared utilities, hooks, and configurations
  - `/config`: Global configuration files
  - `/hooks`: Reusable React hooks
  - `/utils`: Utility functions and helpers
- `/apps`: Contains individual applications
- `/packages/ui`: Shared UI components
- `/packages/store`: Global state management

## Package Management

### Shared Content Guidelines

1. **Global States**

   - Store global state management in `/packages/store`
   - Follow the established state management pattern

2. **Shared Utilities**

   - Place reusable utilities in `/packages/shared/utils`
   - Document all utility functions with JSDoc comments <!-- If required-->
   - Include unit tests for all utilities

3. **Shared Hooks**

   - Store custom hooks in `/packages/shared/hooks`
   - Follow React hooks naming convention (use\*)
   - Include usage examples in comments

4. **Configuration**
   - Store global configurations in `/packages/shared/config`
   - Use environment variables for sensitive data
   - Document all configuration options

## Branching Strategy

We follow a structured branching strategy:

1. **Main Branches**

   - `main`: Production-ready code
   - `dev`: Development branch for integration

2. **Feature Branches**

   - Format: `feature/description-of-feature`
   - Example: `feature/user-authentication`

3. **Bug Fix Branches**

   - Format: `fix/description-of-fix`
   - Example: `fix/login-validation`

4. **Hotfix Branches**
   - Format: `hotfix/description-of-issue`
   - Example: `hotfix/security-patch`

## Commit Guidelines

Follow these commit message conventions:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding or modifying tests
- `chore`: Maintenance tasks

Example:

```
feat(auth): implement OAuth2 authentication

- Add Google OAuth2 integration
- Implement token management
- Add user profile fetching

Closes #123
```

## Pull Request Process

1. Create a branch from `dev` following the branching strategy
2. Make your changes and commit following the commit guidelines
3. Push your branch and create a PR to `dev`
4. Ensure all CI checks pass
5. Request review from at least one maintainer
6. Address any review comments
7. Once approved, your PR will be merged into `dev`

## Development Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   bun install
   ```
3. Start the development server:
   ```bash
   bun dev
   ```

## Code Style

- Follow the project's ESLint and Prettier configurations
- Write meaningful comments and documentation
- Follow React best practices
- Write unit tests for new features

## Questions?

If you have any questions, please open an issue or contact the maintainers.
