import { Alert, Button, Text } from '@mantine/core';
import type { ErrorComponentProps } from '@tanstack/react-router';

export function AdminDashboardPageError({ error, reset }: ErrorComponentProps) {
  return (
    <Alert color="red" title="Metrics unavailable">
      <Text size="sm">{error instanceof Error ? error.message : String(error)}</Text>
      <Button variant="subtle" color="red" size="xs" mt="sm" onClick={() => reset()}>
        Retry
      </Button>
    </Alert>
  );
}
