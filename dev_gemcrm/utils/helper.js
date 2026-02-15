/* eslint-disable camelcase */

import { __ } from '@wordpress/i18n';
import axios from 'axios';
import { useLocation } from 'react-router-dom';
// import moment from 'moment-timezone';
export const {
  nonce,
  zen_crm_nonce,
  rest_url,
  ajaxurl,
  namespace,
  plugin_root_url,
  plugin_root_path,
  site_url,
  route_path,
  is_plain_permalink,
  // menu,
  admin_url,
  // dashboard,
  // logout_url,
  // woocommerce_is_active,
  // pmpro_is_active,
  // current_user_id,
  // is_pro,
  is_pro_active,
  is_admin,
  // is_rtl,
  // addons,
  current_user_can,
  // customize_url,
  // woo_store,
  // editor_settings,
  // login_url,
  current_permalink,
  // is_enabled_gemcrm_login,
  toplevel_menu_icon_url,
  // toplevel_menu_title,
  // logo_url,
  // zoomSetup,
  // is_disabled_lessons_right_click,
  // is_enabled_course_share,
  // is_enabled_gemcrm_lesson_note,
  // is_enabled_course_review,
  // is_enabled_course_wishlist,
  // is_enabled_lessons_content_title,
  // lessons_topic_length,
  // is_enabled_earning,
  // users_can_register,
  // admin_notices,
  // storeengine_addons,
  // storeengine_nonce,
  // storeengine_is_active,
  // youtube_api_key,
  // is_ablocks_active,
  // is_storeengine_active,
  // certificates,
  // gemcrm_is_hp_lesson_active,
  // ecm_is_active,
} = window.GemCrmGlobal;

export const API = axios.create({
  baseURL: rest_url,
  headers: {
    'content-type': 'application/json',
    'X-WP-Nonce': nonce,
    'Cache-Control': 'no-cache', // Prevent caching
  },
});
export const generateSlug = (value) => {
  return value
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '');
};

export const reactDebounce = (callback, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(function () {
      callback.apply(this, args);
    }, wait);
  };
};

export const generateRandomSlug = (length = 3) => {
  return (
    Math.random().toString(20).substr(2, length) +
    new Date().getMilliseconds()
  );
};

export const modalMediumWidthStyles = {
  overlay: {
    background: 'rgba(35, 40, 45, 0.62)',
    zIndex: 9999,
  },
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    padding: 0,
    transform: 'translate(-50%, -50%)',
  },
};

export const modalFullWidthStyles = {
  overlay: {
    background: 'rgba(35, 40, 45, 0.62)',
    zIndex: 9999,
  },
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    width: '50%',
    marginRight: '-50%',
    padding: 0,
    transform: 'translate(-50%, -50%)',
  },
};

export const modalCustomSmallStyles = {
  overlay: {
    background: 'rgba(35, 40, 45, 0.62)',
    zIndex: 9999,
  },
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    width: '50%',
    marginRight: '-50%',
    padding: 0,
    transform: 'translate(-50%, -50%)',
  },
};

export const copyToClipboard = (copyText) => {
  const tempInput = document.createElement('input');
  tempInput.value = copyText;
  document.body.appendChild(tempInput);
  tempInput.select();
  document.execCommand('copy');
  document.body.removeChild(tempInput);
};
export const compareConditionValue = (condition, allFieldsValue) => {
  let flag = true;
  if (condition === undefined) return flag;
  for (const [key, value] of Object.entries(condition)) {
    if (allFieldsValue[key] === value) {
      flag = false;
    } else {
      flag = true;
    }
  }
  return flag;
};

export const IsJsonString = (str) => {
  try {
    JSON.parse(str);
  } catch (e) {
    return false;
  }
  return true;
};

export const getUserInitialValues = (data) => {
  if (data) {
    const {
      first_name,
      last_name,
      profile_photo,
      cover_photo,
      phone_number,
      designation,
      bio,
      website_url,
      github_url,
      facebook_url,
      twitter_url,
      linkedin_url,
    } = data?.gemcrm_meta;
    return {
      first_name,
      last_name,
      gemcrm_profile_photo: profile_photo,
      gemcrm_cover_photo: cover_photo,
      gemcrm_phone_number: phone_number,
      gemcrm_profile_designation: designation,
      gemcrm_profile_bio: bio,
      gemcrm_website_url: website_url,
      gemcrm_github_url: github_url,
      gemcrm_facebook_url: facebook_url,
      gemcrm_twitter_url: twitter_url,
      gemcrm_linkedin_url: linkedin_url,
    };
  }
};

export const getTagSuggestions = (data) => {
  return (
    data &&
    data.reduce(function (acc, item) {
      acc.push(item?.name);
      return acc;
    }, [])
  );
};

export const prepareSavedTags = (data, values) => {
  if (values && data) {
    return data?.reduce(function (acc, item) {
      if (values.includes(item?.id)) {
        acc.push(item.name);
        return acc;
      }
      return acc;
    }, []);
  }
  return [];
};

export const delayStatusChanged = (
  firstStatus,
  secondStatus,
  thirdStatus,
  setState
) => {
  if (firstStatus) {
    setState(firstStatus);
  }
  setTimeout(() => {
    if (secondStatus) {
      setState(secondStatus);
    }
    if (thirdStatus) {
      setTimeout(() => {
        setState(thirdStatus);
      }, 3000);
    }
  }, 1000);
};

export const generateUserName = (item) => {
  if (item?.first_name || item?.last_name) {
    return item.first_name + ' ' + item.last_name;
  }
  return item?.user_nicename;
};

/**
 * Make AxiosError object.
 *
 * @param  message
 * @param  response
 * @param  code
 * @return {AxiosError}
 */
const makeAxiosError = (message, response, code = 'UNKNOWN') => {
  return new AxiosError(
    message,
    'ERR_' + (code ? code : 'UNKNOWN'),
    response.config,
    response.request,
    response
  );
};

/**
 * Process ajax error data and throw error.
 *
 * @param  data
 * @param  response
 *
 * @throws {Error|AxiosError}
 */
const processAjaxError = (data, response) => {
  if ('string' === typeof data) {
    throw new Error(data);
  }

  if (data && 'object' === typeof data && data?.message) {
    const error = new Error(data.message);
    if (data?.code) error.code = data.code;

    throw error;
  }

  if (
    data &&
    Array.isArray(data) &&
    data.length &&
    data[0].code &&
    data[0].message
  ) {
    if (1 === data.length) {
      const error = new Error(data[0].message);
      error.code = data[0].code;

      throw error;
    }

    throw makeAxiosError(
      __(
        'Something went wrong. Please try again after sometime.',
        'storeengine'
      ),
      response
    );
  }

  throw new Error(
    __(
      'Something went wrong. Please try again after sometime.',
      'storeengine'
    )
  );
};

/**
 * Send post request to WP ajax endpoint action.
 *
 * @param  action
 * @param  payload
 * @param  isRaw
 * @return {Promise<axios.AxiosResponse<any>|void>}
 *
 * @deprecated use makeRequest2
 * @see makeRequest2
 */
export const makeRequest = async (payload = {}, isRaw = false) => {
  let form_data = new FormData(); // eslint-disable-line
  form_data.append('security', gemcrm_nonce);

  Object.entries(payload).forEach(([key, value]) => {
    if (!isRaw && typeof value === 'object' && value !== null) {
      form_data.append(key, JSON.stringify(value));
    } else {
      form_data.append(key, value);
    }
  });

  try {
    const response = await axios.post(ajaxurl, form_data);
    return response;
  } catch (error) {
    console.error('Request Error:', error);
    throw error;
  }
};

/**
 * Send post request to WP ajax endpoint action.
 *
 * Send post request and throw if success false, enhancing error handling.
 *
 * @param {string}  action  Ajax Action name.
 * @param {Object}  payload Payload data
 * @param {boolean} [isRaw] Optional. If true will not stringify nested object. Default false (stringify nested object).
 * @return {Promise<any>}
 * @throws {Error|AxiosError}
 */
export const makeRequest2 = async (payload = {}, isRaw = false) => {
  const form_data = new FormData();
  form_data.append('security', gemcrm_nonce);

  Object.entries(payload).forEach(([key, value]) => {
    if (!isRaw && typeof value === 'object' && value !== null) {
      form_data.append(key, JSON.stringify(value));
    } else {
      form_data.append(key, value);
    }
  });

  const response = await axios.post(ajaxurl, form_data);
  const {
    data: { success, data },
  } = response;

  if (!success) {
    processAjaxError(data, response);
  }

  return data;
};


export const runUploader = (config = {}, isMulti = false) => {
  return new Promise((resolve) => {
    let frame; // eslint-disable-line
    // If the media frame already exists, reopen it.
    if (frame) {
      frame.open();
      return;
    }

    config = {
      attachment_id: 0,
      title: __('Select or Upload Media', 'storeengine'),
      button_text: __('Use this media', 'storeengine'),
      ...config,
    };

    const { title, button_text, attachment_id } = config;

    delete config.title;
    delete config.button_text;
    delete config.attachment_id;

    // @see wp-admin/js/site-icon.js for cropping support.

    // Create a new media frame
    frame = wp.media({
      title,
      button: { text: button_text },
      multiple: isMulti, // Set to true to allow multiple files to be selected
      ...config,
    });

    if (attachment_id) {
      frame.on('open', function () {
        const selection = frame.state().get('selection');
        const attachment = wp.media.attachment(attachment_id);
        attachment.fetch();
        selection.add(attachment ? [attachment] : []); // Pre-select the attachment
      });
    }

    // When an image is selected in the media frame...
    frame.on('select', function () {
      const selection = frame.state().get('selection');
      const selected = isMulti
        ? selection.toArray().map((item) => item.toJSON())
        : selection.first().toJSON();
      resolve(selected);
    });

    // Finally, open the modal on click
    frame.open();
  });
};

export const lessonIsComplete = (allLessons, playLessonArrayIndex) => {
  if (allLessons.length) {
    return allLessons[playLessonArrayIndex]?.is_completed;
  }
  return false;
};

export const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

export const getUserWithdrawInitialValues = (data) => {
  return {
    withdrawMethodType: '',
    echeckAddress: '',
    bankAccountName: '',
    bankAccountNumber: '',
    bankName: '',
    bankIBAN: '',
    bankSWIFTCode: '',
    ...data,
  };
};

export const debounce = (callback, wait) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(function () {
      callback.apply(this, args);
    }, wait);
  };
};

export const prepare_term_data = (terms, parentId = 0) => {
  if (!terms) return [];
  const data = [];
  terms.forEach((term) => {
    if (parseInt(term?.parent) === parseInt(parentId)) {
      const updatedTerm = {
        ...term,
        children: prepare_term_data(terms, term.id),
      };
      data.push(updatedTerm);
    }
  });
  return data;
};

export const quizModalStyles = {
  overlay: {
    background: 'rgba(35, 40, 45, 0.62)',
    zIndex: '9999',
  },
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
  },
};

export const questionModalStyles = {
  overlay: {
    background: 'rgba(35, 40, 45, 0.62)',
    zIndex: '9999',
  },
  content: {
    top: '50%',
    left: '50%',
    right: 'auto',
    bottom: 'auto',
    marginRight: '-50%',
    transform: 'translate(-50%, -50%)',
  },
};

export const timeStringGenerator = (paramTime, unit) => {
  let timeString = '';
  const time = parseInt(paramTime);
  switch (unit) {
    case 'seconds':
      timeString = `00:00:${time}`;
      break;
    case 'minutes':
      timeString = `00:${time}:00`;
      break;
    case 'hours':
      timeString = `${time}:00:00`;
      break;
    case 'days':
      timeString = `${time * 24}:00:00`;
      break;
    case 'weeks':
      timeString = `${time * 168}:00:00`;
      break;
    default:
      timeString = '00:00:00';
      break;
  }
  return timeString;
};

export const timeToSecondsGenerator = (paramTime, unit) => {
  let time = parseInt(paramTime);
  switch (unit) {
    case 'seconds':
      time = time;
      break;
    case 'minutes':
      time = time * 60;
      break;
    case 'hours':
      time = time * 3600;
      break;
    case 'days':
      time = time * 86400;
      break;
    case 'weeks':
      time = time * 604800;
      break;
    default:
      time = 0;
      break;
  }
  return time;
};

export const fireNotify = (message, type = '', position = 'top-right') => {
  // switch (type) {
  //   case 'error':
  //     return toast.error(
  //       <div className="gemcrm-toasts">
  //         <div className="gemcrm-toasts__icon">
  //           <span className="gemcrm-icon gemcrm-icon--information gemcrm-icon--information-error"></span>
  //         </div>
  //         <p className="gemcrm-toasts-message">{message}</p>
  //       </div>,
  //       {
  //         position,
  //         hideProgressBar: true,
  //       }
  //     );
  //   case 'info':
  //     return toast.info(
  //       <div className="gemcrm-toasts">
  //         <div className="gemcrm-toasts__icon">
  //           <span className="gemcrm-icon gemcrm-icon--information"></span>
  //         </div>
  //         <p className="gemcrm-toasts-message">{message}</p>
  //       </div>,
  //       {
  //         position,
  //         hideProgressBar: true,
  //       }
  //     );
  //   case 'warning':
  //     return toast.warning(
  //       <div className="gemcrm-toasts">
  //         <div className="gemcrm-toasts__icon">
  //           <span className="gemcrm-icon gemcrm-icon--notification"></span>
  //         </div>
  //         <p className="gemcrm-toasts-message">{message}</p>
  //       </div>,
  //       {
  //         position,
  //         hideProgressBar: true,
  //       }
  //     );
  //   default:
  //     return toast.success(
  //       <div className="gemcrm-toasts">
  //         <div className="gemcrm-toasts__icon">
  //           <span className="gemcrm-icon gemcrm-icon--check"></span>
  //         </div>
  //         <p className="gemcrm-toasts-message">{message}</p>
  //       </div>,
  //       {
  //         position,
  //         hideProgressBar: true,
  //       }
  //     );
  // }
};

export const getAddonActiveStatus = (allAddons, addonName, isPro = false) => {
  // if pro is inactive
  if (isPro && !is_pro) {
    return false;
  }
  if (allAddons[addonName]) {
    return allAddons[addonName] === true;
  }
  return false;
};

export const sliceString = (text, length = 20, more = '...') => {
  if (!text || text.length < length) {
    return text;
  }

  return text.slice(0, length).replace(/(^[\s]+|[\s]+$)/g, '') + more;
};

export const hideHtmlTags = (html) => {
  const div = document.createElement('div');
  div.innerHTML = html;
  return div.textContent || div.innerText || '';
};

export const getQuizTypeLabel = (type) => {
  let label = '';
  switch (type) {
    case 'trueFalse':
      label = __('True/False', 'gemcrm');
      break;

    case 'singleChoice':
      label = __('Single Choice', 'gemcrm');
      break;

    case 'multipleChoice':
      label = __('Multiple Choice ', 'gemcrm');
      break;

    case 'imageAnswer':
      label = __('Image Answer', 'gemcrm');
      break;

    case 'shortAnswer':
      label = __('Short Answer', 'gemcrm');
      break;

    case 'fillInTheBlanks':
      label = __('Fill In The Blanks', 'gemcrm');
      break;

    default:
      break;
  }
  return label;
};

// export const timezoneOptions = moment.tz.names().map((tz) => {
//   const offset = moment.tz(tz).utcOffset() / 60;
//   const offsetStr = `(GMT${offset >= 0 ? '+' : ''}${offset}:00) ${tz.replace(
//     '_',
//     ' '
//   )}`;

//   return {
//     label: offsetStr,
//     value: tz,
//   };
// });

export const renderError = (e) => {
  fireNotify(e?.response?.data?.message ?? e?.message, 'error');
};

export const capitalizeFirstLetter = (string) => {
  return string?.charAt(0)?.toUpperCase() + string?.slice(1);
};

export const getTranslatedStatus = (status) => {
  const statusLabel = {
    publish: __('Published', 'gemcrm'),
    future: __('Scheduled', 'gemcrm'),
    submitted: __('Submitted', 'gemcrm'),
    pending: __('Pending', 'gemcrm'),
    draft: __('Draft', 'gemcrm'),
    trash: __('Trash', 'gemcrm'),
    completed: __('Approved', 'gemcrm'),
    approved: __('Approve', 'gemcrm'),
    processing: __('Processing', 'gemcrm'),
    cancel: __('Cancel', 'gemcrm'),
    private: __('Private', 'gemcrm'),
    pass: __('Pass', 'gemcrm'),
    passed: __('Passed', 'gemcrm'),
    success: __('Success', 'gemcrm'),
    answered: __('Answered', 'gemcrm'),
    active: __('Active', 'gemcrm'),
    expired: __('Expired', 'gemcrm'),
    running: __('Running', 'gemcrm'),
    rejected: __('Rejected', 'gemcrm'),
    failed: __('Failed', 'gemcrm'),
    archived: __('Archived', 'gemcrm'),
  };

  return statusLabel[status];
};

const { isArray } = Array;

/**
 * Shows Notification toast.
 *
 * @param {string|[{code:string,message:string}]} message Message to show.
 * @param {'error'|'info'|'warning'|'success'}    [type]  [Optional] Notification type. Default type is `info`
 *
 * @param                                         suffix
 * @return void
 */
export const notification = (type, message, suffix = 'dashboard') => {
  let timer = null;
  let closeIn = 5000;

  if (!message) return;

  let icon = '';
  if (type === 'success') {
    icon = 'check';
  } else if (type === 'error') {
    icon = 'information';
  }

  type = ['success', 'warning', 'error', 'info'].includes(type)
    ? type
    : 'info';

  const closeHandler = (e) => {
    e && e.preventDefault();
    notificationDiv.remove();
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const checkInterval = () => {
    closeIn -= 1000;
    if (closeIn <= 0) {
      closeHandler();
    }
  };

  const notificationDiv = document.createElement('div');
  notificationDiv.className = `gemcrm-notification gemcrm-notification--${suffix} ${type ? `gemcrm-notification--${type}` : `gemcrm-notification--success`
    }`;
  notificationDiv.setAttribute('aria-live', 'polite');
  notificationDiv.onmouseenter = () => clearInterval(timer);
  notificationDiv.onmouseleave = () =>
    (timer = setInterval(checkInterval, 1000));

  const messageParagraph = document.createElement('p');
  messageParagraph.className = 'gemcrm-notification__message';
  messageParagraph.style.gap = '10px';

  if (Array.isArray(message) && message[0].code && message[0].message) {
    if (message.length === 1) {
      message = message[0].message;
    } else {
      const errors = [...message];
      message = '<ul class="gemcrm-m-0" style="padding-left:1rem;">';
      for (const err of errors) {
        message += `<li><label class="error-msg" for="${err.code}">${err.message}</label></li>`;
      }

      message += '</ul>';
    }
  }

  messageParagraph.innerHTML = message;
  notificationDiv.appendChild(messageParagraph);

  const closeButton = document.createElement('button');
  closeButton.className = 'gemcrm-btn gemcrm-btn--bg-red';
  closeButton.style.padding = 0;
  closeButton.setAttribute('data-suffix', 'close-notification');
  closeButton.setAttribute('aria-label', __('Close', 'gemcrm'));
  closeButton.innerHTML = `<span class="gemcrm-icon gemcrm-icon--close" style="display:flex;" aria-hidden="true"></span>`;
  closeButton.onclick = closeHandler;

  notificationDiv.appendChild(closeButton);

  timer = setInterval(checkInterval, 1000);

  document.body.appendChild(notificationDiv);

  try {
    const links = document.querySelectorAll(
      '.gemcrm-notification__message a'
    );
    for (const idx in links) {
      if (links[idx].href && '#' !== links[idx].href) {
        links[idx].target = '_blank';
      }
    }
  } catch (er) { }
};

export const getImageUrlById = async (id) => {
  if (!id) return null;

  const res = await fetch(`/wp-json/wp/v2/media/${id}`, {
    headers: {
      'X-WP-Nonce': window.wpApiSettings?.nonce,
    },
  });
  const data = await res.json();

  return data?.source_url || null;
};

/**
 * Convert a timestamp or date string to "time ago" format
 * @param {number|string|Date} createTime - The previous timestamp / date
 * @returns {string} - Time ago label
 */
// utils/timeAgo.js

export const timeAgo = (createTime) => {
  createTime = createTime.endsWith("Z") ? createTime : createTime + "Z"
  const previous = new Date(createTime).getTime();
  const current = Date.now();
  const diffInSeconds = Math.floor((current - previous) / 1000);

  if (diffInSeconds < 10) return 'just now';
  if (diffInSeconds < 60) return `${diffInSeconds} sec ago`;

  const minutes = Math.floor(diffInSeconds / 60);
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days > 1 ? 's' : ''} ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months} month${months > 1 ? 's' : ''} ago`;

  const years = Math.floor(months / 12);
  return `${years} year${years > 1 ? 's' : ''} ago`;
};



export const getFieldName = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '_');
