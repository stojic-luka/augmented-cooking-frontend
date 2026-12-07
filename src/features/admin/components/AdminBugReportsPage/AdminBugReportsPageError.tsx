import { Alert, Button, Stack, Text } from '@mantine/core';
import type { ErrorComponentProps } from '@tanstack/react-router';

export function AdminBugReportsPageError({ error, reset }: ErrorComponentProps) {
  return (
    <Alert color="red" title="Something went wrong">
      <Stack gap="sm">
        <Text size="sm">{error instanceof Error ? error.message : String(error)}</Text>
        <Button size="xs" variant="subtle" onClick={reset}>
          Try again
        </Button>
      </Stack>
    </Alert>
  );
}
