import type { PostHog } from 'posthog-js'
import type { PostHogProject } from './visit'

type Props = Record<string, string | number | boolean>
type Event = { name: string; path: string; properties: Props }

// The SDK also constructs URL properties independently of our own page views.
// Preserve the public route, never query values, form input or URL fragments.
function cleanURL(raw: string, routes: string[]) {
  try {
    const url = new URL(raw, location.origin)
    if (url.origin === location.origin && routes.includes(url.pathname)) return url.origin + url.pathname
  } catch {}
}

function redact(properties: Record<string, unknown> | undefined, routes: string[]) {
  if (!properties) return
  for (const [key, value] of Object.entries(properties)) {
    if (/referr|search_engine|search_keyword|utm_|gclid|fbclid|\$ip$|\$elements|query_param/i.test(key)) {
      delete properties[key]
    } else if (typeof value === 'string' && key.includes('url')) {
      properties[key] = cleanURL(value, routes)
    }
  }
}

let client: PostHog | undefined

export function startProductAnalytics(project: PostHogProject, routes: string[], replay: boolean) {
  let stopped = false
  let ready = false
  const queue: Event[] = []
  function send({ name, path, properties }: Event) {
    client?.capture(name, {
      ...properties,
      $current_url: location.origin + path,
      $pathname: path,
      ...(name === '$exception' ? {
        // Do not collect unsanitized exception messages, stacks, or rejected payloads.
        $exception_list: [{ type: properties.kind, value: 'Unhandled browser error', mechanism: { handled: false } }],
      } : {}),
    })
  }
  void import('posthog-js').then(({ default: sdk }) => {
    if (stopped) return
    if (!client) {
      client = sdk.init(project.key, {
        api_host: 'https://' + project.region + '.i.posthog.com',
        ui_host: 'https://' + project.region + '.posthog.com',
        // Exercise the real SDK in the local Playwright suite with intercepted requests.
        opt_out_useragent_filter: location.hostname === '127.0.0.1',
        cross_subdomain_cookie: false,
        persistence: 'cookie',
        cookie_expiration: 30,
        opt_out_persistence_by_default: true,
        person_profiles: 'always',
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
        capture_heatmaps: true,
        capture_exceptions: false,
        capture_dead_clicks: false,
        rageclick: false,
        capture_performance: false,
        enable_recording_console_log: false,
        advanced_disable_feature_flags: true,
        disable_surveys: true,
        disable_product_tours: true,
        disable_conversations: true,
        respect_dnt: true,
        save_referrer: false,
        save_campaign_params: false,
        disable_capture_url_hashes: true,
        mask_personal_data_properties: true,
        mask_all_text: true,
        mask_all_element_attributes: true,
        disable_session_recording: !replay,
        session_recording: {
          maskAllInputs: true,
          blockSelector: 'form, input, textarea, [contenteditable], .studio, canvas, .visit-choice',
          captureCanvas: { recordCanvas: false },
          recordBody: false,
          recordHeaders: false,
          maskCapturedNetworkRequestFn(request) {
            const name = cleanURL(request.name, routes)
            return name ? { ...request, name } : null
          },
        },
        before_send(event) {
          if (!routes.includes(location.pathname)) return null
          const p = event.properties
          for (const props of [p, p.$set, p.$set_once, event.$set, event.$set_once]) redact(props, routes)
          if (p.$heatmap_data) {
            const points: Record<string, unknown> = {}
            for (const [url, data] of Object.entries(p.$heatmap_data)) {
              const clean = cleanURL(url, routes)
              if (clean && ['/', '/work', '/work/rings'].includes(new URL(clean).pathname)) points[clean] = data
            }
            if (!Object.keys(points).length) return null
            p.$heatmap_data = points
          }
          return event
        },
      })
    }
    if (!client) return
    if (client.has_opted_out_capturing()) client.opt_in_capturing({ captureEventName: false })
    if (!replay) client.stopSessionRecording()
    else if (client.config.disable_session_recording) client.startSessionRecording()
    ready = true
    queue.splice(0).forEach(send)
  }).catch(() => { queue.length = 0 }) // Blocked analytics must never interrupt navigation or alerts.

  return {
    track(name: string, path: string, properties: Props) {
      if (stopped) return
      const event = { name: name === 'javascript_error' ? '$exception' : name, path, properties }
      if (!ready) {
        if (queue.length < 60) queue.push(event)
      } else send(event)
    },
    ids() {
      if (stopped || !ready || !client) return {}
      return {
        visitor: client.get_distinct_id(),
        replay: replay && client.sessionRecordingStarted() ? client.get_session_id() : undefined,
      }
    },
    stop() {
      stopped = true
      queue.length = 0
      if (client && ready) {
        client.stopSessionRecording()
        client.opt_out_capturing()
      }
    },
  }
}
