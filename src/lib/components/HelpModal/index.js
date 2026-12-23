import AppModal from '../AppModal';
import { layers } from '../../layers';
import { useCallback, useEffect, useState } from 'react';
import { Text, Group, ActionIcon } from '@mantine/core';
import { useStateContext } from '../useRouter/StateProvider';

const RATIO = 16 / 9;

const HelpModal = ({ iframeId = 'tutorial-iframe' }) => {
    const [height, setHeight] = useState();
    const [loading, setLoading] = useState(false);
    const { stateData, setModal } = useStateContext();
    const openModal = stateData.modal;

    const updateHeight = useCallback(() => {
        let widthPercentage = document.getElementById(iframeId);
        if (widthPercentage) {
            widthPercentage = widthPercentage.offsetWidth;
            widthPercentage = widthPercentage / window.innerWidth;
        } else {
            widthPercentage = 0.9;
        }
        const calculatedHeight = window.innerWidth * widthPercentage * (1 / RATIO);
        const maxHeight = window.innerHeight - 180;
        setHeight(Math.min(calculatedHeight, maxHeight));
    }, [iframeId]);

    /* oxlint-disable react/set-state-in-effect -- A newly opened iframe needs a loading reset and measurement of its committed DOM width. */
    useEffect(() => {
        if (openModal?.status) {
            setLoading(true);
            updateHeight();
        }
    }, [openModal, updateHeight]);
    /* oxlint-enable react/set-state-in-effect */

    useEffect(() => {
        window.addEventListener("resize", updateHeight);
        return () => {
            window.removeEventListener("resize", updateHeight);
        };
    }, [updateHeight]);

    function resetIframe() {
        const iframe = document.getElementById(iframeId);
        iframe.src = openModal?.data?.url;
    }

    return (
        <div>
            {openModal?.status &&
                    <AppModal size="xl" open={openModal.status} zIndex={layers.popover}
                        onClose={() => setModal({ status: false, data: {} })}
                        title={<Group>
                            <div>
                                <Text>{openModal.data?.title}</Text>
                                <Text size="xs">{openModal.data?.subTitle}</Text>
                            </div>
                            <ActionIcon aria-label="Reload" onClick={resetIframe}>↻</ActionIcon>
                        </Group>}>
                        {loading && <div>{"Loading..."}</div>}
                        {openModal?.data?.url && <iframe
                            id={iframeId}
                            style={{ width: '100%', height: `${height}px` }}
                            title={openModal?.data?.title || ''}
                            src={openModal?.data?.url}
                            allowFullScreen
                            frameBorder="0"
                            loading="lazy"
                            sandbox="allow-scripts allow-popups allow-forms allow-presentation"
                            onLoad={() => setLoading(false)}
                        />}
                    </AppModal>}
        </div>
    );
};

export default HelpModal;
