import React from 'react';
import { useTranslation } from 'react-i18next';

// Stable `{ t, i18n }` options for translate helpers, callbacks and column definitions: the
// reference changes only with the translator or the language.
export function useTranslationOptions(t, i18n) {
    const language = i18n?.language;
    // oxlint-disable-next-line react/exhaustive-deps -- language is listed so a language switch on the same i18n instance yields new options
    return React.useMemo(() => ({ t, i18n }), [t, i18n, language]);
}

/**
 * Custom hook for handling translations in components that work with UiModel.
 * Consolidates the translation initialization pattern used across Form, Grid, and field components.
 *
 * @param {Object} model - The UiModel instance that may contain a custom tTranslate function
 * @returns {Object} Translation utilities { translate, i18n, tOpts, tTranslate }
 */
export function useModelTranslation(model) {
    const { t: translate, i18n } = useTranslation();
    const tOpts = useTranslationOptions(translate, i18n);
    const tTranslate = model?.tTranslate ?? ((key) => key);

    return { translate, i18n, tOpts, tTranslate };
}