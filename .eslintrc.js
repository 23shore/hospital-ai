module.exports = {
    extends: require.resolve('@umijs/max/eslint'),
    rules: {
        '@typescript-eslint/no-use-before-define': 'off', // 去除使用前必须先申明规则
    },
};
