import { Box, Breadcrumbs, Text, Anchor, Button, ActionIcon, Paper, Flex } from '@mantine/core';
import ThemeBoundary from '../ThemeBoundary';
import { useEffect, useMemo } from "react";

import { withTranslation } from "react-i18next";
import Typography from "../Typography";
import useMobile from "../useMobile";
import HelpModal from "../HelpModal";
import { useTranslation } from "react-i18next";

const EMPTY_BREADCRUMBS = [];

function PageTitle({
  titleHeading,
  navigate,
  name = null,
  RightComponent = null,
  mobileRightComponent,
  title = "",
  titleClass = "text-theme-blue text-max-width",
  showBreadcrumbs,
  breadcrumbs = EMPTY_BREADCRUMBS,
  enableBackButton = false,
  breadcrumbColor,
  showHelpButton = false,
  model
}) {
  const isMobile = useMobile(true);
  const breadcrumbsLasIndex = breadcrumbs.length - 1;
  const needToShowBreadcrumbs = showBreadcrumbs && breadcrumbs.length;
  const { t: translate, i18n } = useTranslation();
  const tOpts = useMemo(() => ({ t: translate, i18n }), [translate, i18n]);
  const tTranslate = model?.tTranslate ?? ((key) => key);

  const handleBack = () => {
    navigate(-1);
  };

  // Update document title when title prop changes
  useEffect(() => {
    if (title) {
      document.title = title;
    }
  }, [title]);

  return (
    <ThemeBoundary>
      <Typography className="print-only" text={tTranslate(titleHeading, tOpts)} />
      {needToShowBreadcrumbs && (<>
        <Paper mb={24} shadow="xs">
          <Box p={16} style={{ backgroundColor: breadcrumbColor || '#fff' }}>
            {/* Add BreadCrumbs  */}
            <Flex gap="sm">
              <Flex style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <Breadcrumbs aria-label="breadcrumb" separator=">" className={`${titleClass} breadcrumbs-text-title text-max-width`}>
                  {breadcrumbs.map((breadcrumb, index) => index < breadcrumbsLasIndex ? (
                    <Anchor component="button" type="button" onClick={handleBack} key={breadcrumbs.slice(0, index + 1).map(item => item.text).join('/')} className={`${titleClass} breadcrumbs-text-title text-max-width`} style={{ textDecoration: 'none', color: 'var(--mantine-primary-color-filled)' }}>
                      {breadcrumb.text}
                    </Anchor>
                  ) : <Text key={breadcrumbs.slice(0, index + 1).map(item => item.text).join('/')} className={`${titleClass} breadcrumbs-text-title text-max-width`}>
                    {breadcrumb.text}
                  </Text>)}
                </Breadcrumbs>
              </Flex>
              {(enableBackButton) && <Flex style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <Button variant="filled" onClick={handleBack}>{tTranslate('Back', tOpts)}</Button>
              </Flex>}
              {showHelpButton && <Flex style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <ActionIcon variant="subtle" title={tTranslate('Help', tOpts)} size="lg">
                  ?
                </ActionIcon>
              </Flex>}
            </Flex>
            {/* Title render */}
            <Box className="app-page-title--first">
              <div>
                <div style={{ display: isMobile ? 'block' : "flex", alignItems: "center" }}>
                  <div style={{ flex: "1 0 auto" }}>
                    <Typography
                      className={`${titleClass} page-text-title`}
                      variant="p"
                      text={tTranslate(titleHeading, tOpts)}
                      name={name}
                    />
                  </div>
                </div>
              </div>
            </Box>
            {/* For Mobile */}
            {!isMobile && (
              <>
                <Box> {RightComponent && <RightComponent />} </Box>
                <Box> {mobileRightComponent} </Box>
              </>
            )}
          </Box>
        </Paper>
        <HelpModal />
      </>)}
    </ThemeBoundary>
  );
}

export default withTranslation()(PageTitle);
