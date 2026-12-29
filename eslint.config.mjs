import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'dev-dist/**/*', 'node_modules/**/*', 'public/**/*', 'android/**/*', 'resources/**/*']
  },
  firebaseRulesPlugin.configs['flat/recommended']
];
