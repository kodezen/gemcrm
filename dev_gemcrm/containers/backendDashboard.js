import React, { useEffect } from 'react';
import { API, namespace, site_url, useQuery } from '@Utils/helper';
// import Contact from '@Containers/pages/Contact';
import Dashboard from '@Containers/pages/Dashboard';
import Contacts from '@Containers/pages/Contacts';
import Lists from '@Containers/pages/Lists';
import Companies from '@Containers/pages/Companies';
import Tags from '@Containers/pages/Tags';
import Campaigns from '@Containers/pages/Campaigns';
import Automations from '@Containers/pages/Automations';
import Settings from '@Containers/pages/Settings';
import EmailTemplate from './pages/EmailTemplate';
import EmailSequence from './pages/EmailSequence';
import RecurringEmail from './pages/RecurringEmail';
import AutomationFunnel from './pages/Automations/AutomationFunnel';
import EmailCampaignForm from './pages/Campaigns/EmailCampaignForm';
import EmailTemplateModal from './pages/EmailTemplate/EmailTemplateModal';
import EmailCampaignModal from './pages/Campaigns/EmailCampaignForm/index'
import Notification from '@Components/Notification';
import RecurringEmailForm from './pages/RecurringEmail/RecurringEmailForm';
import REmailComposeEditor from './pages/RecurringEmail/REmailComposeEditor';
import ContactDetails from './pages/Contacts/ContactDetails';
import CompanyDetails from './pages/Companies/CompanyDetails';
import SequencesControls from './pages/EmailSequence/SequencesControls';
import SequenceCampaignForm from './pages/EmailSequence/SequencesControls/SequenceCampaignForm';
import CampaignReports from './pages/Campaigns/CampaignReports';
import RecurringCampaignReports from './pages/RecurringEmail/CampaignReports';
import SequenceCampaignReports from './pages/EmailSequence/CampaignReports';
import { Subscribers } from './pages/EmailSequence/SequencesControls/Subscribers';


const renderSwitch = (page, id, action, path, sub, sequenceId, campaign_id) => {

  switch (page) {
    case 'gemcrm':
      return <Dashboard />;

    case 'gemcrm-contacts':
      if (path === 'lists') {
        return <Lists />
      }
      // if (path === 'cmp') {
      //   if (id) {
      //     return <CompanyDetails id={id} />;
      //   }
      //   return <Companies />
      // }

      if (path === 'tags') {
        return <Tags />
      }
      if (id) {
        return <ContactDetails id={id} />;
      }
      return <Contacts />;

    case 'gemcrm-campaigns':

      if (path === 'rcmg' && (id || action)) {
        return <RecurringEmailForm id={id} />
      }

      if (path === 'rcmg') {
        if (sub === 'recurring-reports' || campaign_id) {
          return <RecurringCampaignReports id={campaign_id} />
        }
        return <RecurringEmail />
        // return <RecurringEmailForm />
        // return <REmailComposeEditor/>
      }

      if (path === 'email-templates') {
        if (action || id) {
          return <EmailTemplateModal id={id} />
        }
        return <EmailTemplate />

      }

      if (path === 'email-sequences' && sub === 'campaign') {
        return <SequenceCampaignForm sequenceId={sequenceId} id={id} action={action} />
      }

      if (path === 'sequence-reports' && sub === 'campaign') {
        return <SequenceCampaignReports sequenceId={sequenceId} id={id} />
      }

      // if (path === 'sequences-campaign') {
      //   return <SequenceCampaignForm id={id} action={action} />
      // }

      if (path === 'email-sequences') {
        if (sub === 'subscriber') {
          return <Subscribers id={sequenceId} />;
        }

        if (sub === 'campaign') {
          return <SequenceCampaignForm sequenceId={sequenceId} id={id} action={action} />;
        }

        if (action === 'edit' && id) {
          return <SequencesControls id={id} />;
        }

        return <EmailSequence />;
      }

      if (path === 'email-sequences') {
        return <EmailSequence />
      }

      if (sub === 'reports' || campaign_id) {
        return <CampaignReports id={campaign_id} />
      }

      if (action || id) {
        return <EmailCampaignModal id={id} />
      }

      return <Campaigns />


    case 'gemcrm-automations':
      if (path === 'funnels') {
        return <AutomationFunnel />
      }
      return <Automations />;
    // return <AutomationFunnel />;

    case 'gemcrm-settings':
      return <Settings />;
    default:
      return <Dashboard />;
  }
}

const BackendDashboard = () => {
  const query = useQuery();
  useEffect(() => {
    const interval = setInterval(async () => {
      await API.get(`${namespace}/ping`)
        .catch(() => { });
    }, 15000);

    return () => clearInterval(interval);
  }, []);
  return (
    <>
      <Notification />
      {
        renderSwitch(
          query.get('page'),
          parseInt(query.get('id')),
          query.get('action'),
          query.get('path'),
          query.get('sub'),
          parseInt(query.get('sequence_id')),
          parseInt(query.get('campaign_id')),
        )
      }

    </>
  );
};

export default BackendDashboard;