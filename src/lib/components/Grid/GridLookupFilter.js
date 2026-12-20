import {
    TextField, Autocomplete, Checkbox, Chip, CircularProgress,
    Typography, Box,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';

export default function GridLookupFilter({
    isMultiSelect, isReadOnly, options, isOptionDisabled, isChunkLoading,
    tTranslate, tOpts, searchInput, selectedValue, handleChange,
    handleOpen, handleClose, handleFocus, handleBlur, handleInputChange,
    setListboxNode, handleScroll, column, isFocused, getOptionSx
}) {
    // Grid filters retain their existing rendering and event contract.
    return (
        <Autocomplete
            multiple={isMultiSelect}
            disabled={isReadOnly}
            options={options}
            sx={{
                '& .MuiAutocomplete-clearIndicator': { visibility: 'visible' },
                '& .MuiAutocomplete-inputRoot': {
                    flexWrap: 'wrap',
                },
            }}
            getOptionKey={(option) => option.value}
            getOptionDisabled={isOptionDisabled}
            filterOptions={(x) => x}
            loading={isChunkLoading}
            loadingText={`${tTranslate('Loading', tOpts)}...`}
            noOptionsText={searchInput
                ? `${tTranslate('No results for', tOpts)} "${searchInput}"`
                : tTranslate('No options available', tOpts)}
            getOptionLabel={(option) => option.label ?? ''}
            isOptionEqualToValue={(option, value) => String(option.value) === String(value.value)}
            value={selectedValue}
            onChange={handleChange}
            onOpen={handleOpen}
            onClose={handleClose}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onInputChange={handleInputChange}
            disableCloseOnSelect={isMultiSelect}
            size="small"
            popupIcon={<KeyboardArrowDownIcon />}
            fullWidth
            slotProps={{
                // MUI's default 8px top padding lives on the listbox itself, which also scrolls -
                // so it's part of the scrollable content and disappears the instant you scroll.
                // Move it onto the (non-scrolling) Paper frame instead so it stays visible.
                paper: { sx: { pt: 1 } },
                listbox: { ref: setListboxNode, onScroll: handleScroll, style: { maxHeight: 280, paddingTop: 0 } },
            }}
            // react-doctor-disable-next-line no-render-prop-children -- renderTags/renderOption/renderInput are MUI Autocomplete's own prop API, not ours to swap for children
            renderTags={(tagValue, getTagProps) => {
                const tagLimit = column.limitTags || 5;
                // Collapsed (blurred): mirror MUI's own limitTags rule, no scroll box needed since the count is bounded.
                if (!isFocused && tagValue.length > tagLimit) {
                    const hiddenCount = tagValue.length - tagLimit;
                    return (
                        <>
                            {tagValue.slice(0, tagLimit).map((option, index) => {
                                const { key, ...tagProps } = getTagProps({ index });
                                return <Chip key={key} {...tagProps} label={option.label} size="small" />;
                            })}
                            <Typography
                                component="span"
                                variant="body2"
                                color="text.secondary"
                                sx={{ ml: 0.5 }}
                                aria-label={`${hiddenCount} ${tTranslate('more selected', tOpts)}`}
                                title={`${hiddenCount} ${tTranslate('more selected', tOpts)}`}
                            >
                                {`+${hiddenCount}`}
                            </Typography>
                        </>
                    );
                }
                // Focused (or few enough to fit anyway): render every chip inside its own bounded,
                // scrollable box - not on `.MuiAutocomplete-inputRoot` itself, since that element also
                // owns the outlined border/radius and its native scrollbar isn't reliably clipped to it.
                return (
                    <Box
                        sx={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: 0.5,
                            width: '100%',
                            maxHeight: 180,
                            overflowY: 'auto',
                        }}
                    >
                        {tagValue.map((option, index) => {
                            const { key, ...tagProps } = getTagProps({ index });
                            return <Chip key={key} {...tagProps} label={option.label} size="small" />;
                        })}
                    </Box>
                );
            }}
            renderOption={(props, option, { selected }) => {
                const { key, ...optionProps } = props;
                return (
                    <li key={key} {...optionProps}>
                        {isMultiSelect && (
                            <Checkbox size="small" disableRipple sx={{ mr: 1, p: 0 }} checked={selected} />
                        )}
                        <Typography variant="body2" noWrap sx={getOptionSx(option)}>{option.label}</Typography>
                    </li>
                );
            }}
            renderInput={(params) => (
                <TextField
                    {...params}
                    variant="outlined"
                    InputProps={{
                        ...params.InputProps,
                        endAdornment: (
                            <>
                                {isChunkLoading && <CircularProgress color="inherit" size={16} />}
                                {params.InputProps.endAdornment}
                            </>
                        ),
                    }}
                />
            )}
        />
    );
}
