import React from 'react';
import { MemoryRouter } from 'react-router-dom';
import {
  render,
  screen,
  waitFor,
  fireEvent,
} from '@folio/jest-config-stripes/testing-library/react';
import { byRole } from 'testing-library-selector';

import {
  LOG_EVENT_OBJECTS,
  REQUEST_ACTIONS,
} from '../constants';
import {
  CirculationLogEventActions,
} from './CirculationLogEventActions';

const mockHasPerm = jest.fn();

jest.mock('@folio/stripes/core', () => ({
  ...jest.requireActual('@folio/stripes/core'),
  useStripes: () => ({ hasPerm: mockHasPerm }),
}));

const renderAndOpenTheActionsMenu = ({ objectType, items, referenceIds, actionType } = {}) => {
  render(
    <CirculationLogEventActions
      items={items}
      referenceIds={referenceIds}
      objectType={objectType}
      actionType={actionType}
    />,
    { wrapper: MemoryRouter },
  );

  const button = screen.queryByRole('button', { name: /actions/ });

  if (button) fireEvent.click(button);
};

describe('Event Actions', () => {
  beforeEach(() => {
    mockHasPerm.mockReset().mockReturnValue(true);
  });

  it('does not render the menu when no actions available', () => {
    renderAndOpenTheActionsMenu();

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  describe('Loan', () => {
    const props = {
      objectType: LOG_EVENT_OBJECTS.LOAN,
      items: [{ loanId: 'loanId' }],
      referenceIds: { userId: 'userId' },
    };

    const menuItem = byRole('menuitem', { name: /loanDetails/ });
    const url = `/users/${props.referenceIds.userId}/loans/view/${props.items[0].loanId}`;

    it('is shown when available', async () => {
      renderAndOpenTheActionsMenu(props);

      await waitFor(() => expect(menuItem.get()).toBeVisible());
      expect(menuItem.get()).toHaveAttribute('href', url);
    });

    it('is not shown for log entry with multiple items', () => {
      renderAndOpenTheActionsMenu({
        ...props,
        items: [{ loanId: 0 }, { loanId: 1 }],
      });

      expect(menuItem.query()).not.toBeInTheDocument();
    });

    it('is not shown without permission', () => {
      mockHasPerm.mockReturnValue(false);

      renderAndOpenTheActionsMenu(props);

      expect(menuItem.query()).not.toBeInTheDocument();
    });

    it('is not shown without user ID', () => {
      mockHasPerm.mockReturnValue(false);

      renderAndOpenTheActionsMenu({
        ...props,
        referenceIds: { userId: undefined },
      });

      expect(menuItem.query()).not.toBeInTheDocument();
    });

    it('is not shown without loan ID', () => {
      mockHasPerm.mockReturnValue(false);

      renderAndOpenTheActionsMenu({
        ...props,
        items: [{ loanId: undefined }],
      });

      expect(menuItem.query()).not.toBeInTheDocument();
    });
  });

  describe('Fee', () => {
    const props = {
      objectType: LOG_EVENT_OBJECTS.FEE,
      referenceIds: { userId: 'userId', feeFineId: 'feeFineId' },
    };

    const menuItem = byRole('menuitem', { name: /feeDetails/ });
    const url = `/users/${props.referenceIds.userId}/accounts/view/${props.referenceIds.feeFineId}`;

    it('is shown when available', async () => {
      renderAndOpenTheActionsMenu(props);

      await waitFor(() => expect(menuItem.get()).toBeVisible());
      expect(menuItem.get()).toHaveAttribute('href', url);
    });

    it('is not shown without permission', () => {
      mockHasPerm.mockReturnValue(false);

      renderAndOpenTheActionsMenu(props);

      expect(menuItem.query()).not.toBeInTheDocument();
    });
  });

  describe('User', () => {
    const props = {
      objectType: LOG_EVENT_OBJECTS.LOAN,
      referenceIds: { userId: 'userId' },
    };

    const menuItem = byRole('menuitem', { name: /userDetails/ });
    const url = `/users/view/${props.referenceIds.userId}`;

    it('is shown when available', async () => {
      renderAndOpenTheActionsMenu(props);

      await waitFor(() => expect(menuItem.get()).toBeVisible());
      expect(menuItem.get()).toHaveAttribute('href', url);
    });

    it('is not shown without permission', () => {
      mockHasPerm.mockReturnValue(false);

      renderAndOpenTheActionsMenu(props);

      expect(menuItem.query()).not.toBeInTheDocument();
    });

    it('is not shown when the request is anonymized', async () => {
      renderAndOpenTheActionsMenu({
        ...props,
        actionType: REQUEST_ACTIONS.ANONYMIZED_REQUEST,
      });

      expect(menuItem.query()).not.toBeInTheDocument();
    });
  });

  describe('Request', () => {
    const props = {
      objectType: LOG_EVENT_OBJECTS.REQUEST,
      referenceIds: { requestId: 'requestId' },
    };

    const menuItem = byRole('menuitem', { name: /requestDetails/ });
    const url = `/requests/view/${props.referenceIds.requestId}`;

    it('is shown when available', async () => {
      renderAndOpenTheActionsMenu(props);

      await waitFor(() => expect(menuItem.get()).toBeVisible());
      expect(menuItem.get()).toHaveAttribute('href', url);
    });

    it('is not shown without permission', () => {
      mockHasPerm.mockReturnValue(false);

      renderAndOpenTheActionsMenu(props);

      expect(menuItem.query()).not.toBeInTheDocument();
    });
  });

  describe('Notice policy', () => {
    const props = {
      objectType: LOG_EVENT_OBJECTS.NOTICE,
      referenceIds: { noticePolicyId: 'noticePolicyId' },
    };

    const menuItem = byRole('menuitem', { name: /noticePolicyDetails/ });
    const url = `/settings/circulation/notice-policies/${props.referenceIds.noticePolicyId}`;

    it('is shown when available', async () => {
      renderAndOpenTheActionsMenu(props);

      await waitFor(() => expect(menuItem.get()).toBeVisible());
      expect(menuItem.get()).toHaveAttribute('href', url);
    });

    it('is not shown without permission', () => {
      mockHasPerm.mockReturnValue(false);

      renderAndOpenTheActionsMenu(props);

      expect(menuItem.query()).not.toBeInTheDocument();
    });
  });

  describe('Template', () => {
    const props = {
      objectType: LOG_EVENT_OBJECTS.NOTICE,
      referenceIds: { templateId: 'templateId' },
    };

    const menuItem = byRole('menuitem', { name: /templateDetails/ });
    const url = `/settings/circulation/patron-notices/${props.referenceIds.templateId}`;

    it('is shown when available', async () => {
      renderAndOpenTheActionsMenu(props);

      await waitFor(() => expect(menuItem.get()).toBeVisible());
      expect(menuItem.get()).toHaveAttribute('href', url);
    });

    it('is not shown without permission', () => {
      mockHasPerm.mockReturnValue(false);

      renderAndOpenTheActionsMenu(props);

      expect(menuItem.query()).not.toBeInTheDocument();
    });
  });
});
