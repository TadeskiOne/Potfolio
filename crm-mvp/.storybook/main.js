/** @type { import('@storybook/react-vite').StorybookConfig } */
const config = {
    stories: [
        '../resources/js/**/*.stories.@(js|jsx|ts|tsx)',
    ],
    framework: {
        name: '@storybook/react-vite',
        options: {},
    },
    viteFinal: async (config) => {
        config.resolve.alias = {
            ...config.resolve.alias,
            '@': new URL('../resources/js', import.meta.url).pathname,
        };
        return config;
    },
};

export default config;
