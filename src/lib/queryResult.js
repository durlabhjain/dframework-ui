// httpRequest resolves a cancelled call to `{ aborted: true }` and a failed one to an error object
// instead of throwing. Query libraries and error boundaries need the throw.
export function throwIfAborted(result) {
    if (result?.aborted) throw new DOMException('Aborted', 'AbortError');
}

const text = value => typeof value === 'string' && value.trim() ? value : undefined;

function failureMessage(result, fallbackMessage) {
    const { error, message, info, errors } = result;
    return text(error) ?? (error instanceof Error && error.message ? error.message : undefined) ?? text(message) ?? text(info)
        ?? text(errors) ?? (Array.isArray(errors) && errors.length ? errors.join(', ') : fallbackMessage);
}

export function throwIfQueryFailed(result, fallbackMessage = 'Something went wrong. Please try again.') {
    throwIfAborted(result);
    if (result?.success === false || result?.error || result?.errors) throw new Error(failureMessage(result, fallbackMessage));
}
