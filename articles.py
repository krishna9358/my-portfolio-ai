"""Native editions of Krishna's From First Principles posts.

A section holds an anchor, a title and a series of paragraphs or HTML figures.
The server renders every section, including the noninteractive examples.
"""
from html import escape
from math import ceil
import re

def block(code):
    return '<pre tabindex="0"><code>'+escape(code.strip())+'</code></pre>'

def controls(label, name, options):
    return (f'<div class="choice" role="group" aria-label="{label}" data-choice="{name}">'
            + ''.join(f'<button type="button" data-value="{v}" aria-pressed="{str(i==0).lower()}">{t}</button>' for i,(v,t) in enumerate(options))+'</div>')

def experiment(key, name, content, caption):
    return f'''<figure class="widget" data-demo="{key}">
    <small>Try it · {name}</small>{content}
    <figcaption>{caption}</figcaption></figure>'''

temperature=experiment('tokens','Sample a next token','''
<div class="prompt">The repository has a <mark id="completion">README</mark></div>
<label class="temper" for="temperature">Temperature <output id="temp">1.0</output></label>
<input type="range" min="0.2" max="2" step="0.1" value="1" id="temperature">
<div id="chances">Scores for README, license, bug and banana are 3, 2, 1 and −1.</div>
<button class="action" id="sample">Sample again ↗</button><span id="result" role="status"></span>
''','These four scores are illustrative. The browser computes the probabilities locally. No model is running.')

http_demo=experiment('http','Revalidate a cached response',
    controls('Which copy do you have?', 'cache', [('none','First visit'),('same','Unchanged'),('stale','Updated')])+'''
    <pre id="wire" aria-live="polite">GET /checks/42 HTTP/1.1
Host: monitor.example

HTTP/1.1 200 OK
ETag: "v8"

{"id":42,"state":"up"}</pre>''',
    'A simplified HTTP/1.1 exchange. The server has version 8. Change the browser’s cached copy to see what goes over the wire.')

access=experiment('access','Evaluate a permission rule',
    controls('Signed in as','subject',[('guest','Guest'),('viewer','Viewer'),('editor','Editor')])+
    controls('Target dashboard','resource',[('same','My team'),('other','Another team')])+
    controls('Operation','operation',[('read','Read'),('edit','Rename')])+'''
    <div class="decision" aria-live="polite"><b id="verdict">401 Unauthorized</b>
    <p id="why">This dashboard requires a signed-in user.</p></div>''',
    'In this example, team members may read their own dashboards. Only editors on that team can rename one. All other requests are denied.')

json_demo=experiment('json','Inspect a JSON round trip',
    controls('Sample input','example',[('time','Date string'),('large','Large ID'),('quoted','Quoted ID'),('broken','Trailing comma')])+'''
    <label for="raw">JSON input</label><textarea id="raw" rows="3" spellcheck="false" maxlength="3000">{"checkedAt":"2026-05-28T10:00:00Z","ms":84}</textarea>
    <label for="roundtrip">After JSON.parse and JSON.stringify</label>
    <pre id="roundtrip" aria-live="polite">{"checkedAt":"2026-05-28T10:00:00Z","ms":84}</pre>
    <p id="jsonnote"></p>''','Edit the sample to try your own values. The text is parsed in your browser and stays on this page.')

posts = [
dict(key='tokens',slug='how-language-models-generate-text',topic='Machine learning',date='6 February 2025',
title='How a language model picks the next token',
subtitle='Follow one prediction through a transformer, then change the temperature and see how the odds move.',
case=('Explore my study of visual prompts','/research/presentation-sensitivity/'),
sources=[('Vaswani et al. · Attention Is All You Need','https://arxiv.org/abs/1706.03762'),('Hugging Face · Training a causal language model from scratch','https://huggingface.co/learn/llm-course/chapter7/6')],
sections=[
('prompt','The unfinished sentence',[
'Imagine typing <em>The repository has a</em> and pausing. As a developer, I can picture three endings immediately. A README. A license. A bug. Each would send the rest of the sentence in a different direction.',
'A language model has a version of this problem at every step. Given the tokens it has seen, it assigns a score to each possible next token. A decoding rule chooses one. That token joins the input for the following step.',
'To see where the scores come from, I’ll use a simplified decoder-only transformer. It captures the central prediction task shared by many chat models. The exact internals of a particular chatbot can differ.'
]),
('tokens','Words become positions',[
'A tokenizer splits text into units the model knows. One token may represent a whole word, part of a word, punctuation or a space attached to a word. The boundary matters. The beginning of a word and the same letters after a space can have different IDs.',
'An ID is just an index. The model uses it to look up a learned vector called an embedding. It also needs information about order. Compare <em>the service calls the worker</em> with <em>the worker calls the service</em>. Counting tokens gives the same answer. The two systems behave differently.',
'Some transformers add a position vector to each embedding. Others rotate parts of the attention calculation according to position. In either case, the model can distinguish where a token appears.'
]),
('attention','What can the last token see?',[
'Suppose I add an earlier sentence. <em>I just cloned the project and I need setup instructions.</em> Suddenly README looks more plausible. Attention is one mechanism that lets information from that earlier sentence influence the prediction.',
'At each position an attention head constructs a query, a key and a value. The query at the final position is compared with the keys at all allowed positions. A scaled dot product gives each pair a score. Softmax converts those scores into weights. The head returns a weighted sum of the corresponding values.',
block('score(i, j) = dot(query[i], key[j]) / √d\nweight[i]   = softmax(score[i])\noutput[i]   = Σ weight[i, j] × value[j]'),
'Here <code>d</code> is the length of a key vector. In causal attention, positions after <code>i</code> are masked before softmax. Otherwise, during training, a position could read the answer it was supposed to predict.',
'Several heads run in parallel. A learned projection combines their outputs. A feed-forward network transforms each position’s features, with residual connections carrying information across layers and normalization keeping the scale manageable. The final representation at the last position is projected into a score for every token in the vocabulary.'
]),
('sampling','One ranking, several possible answers',[
'The scores are called logits. At temperature 1, we exponentiate the logits and divide each result by the sum. For another positive temperature, first divide every logit by that temperature. Lower values amplify differences. Higher values flatten them.',
temperature,
'With scores 3 and 2, the first candidate is about 2.72 times as likely as the second at temperature 1. At 0.5 the ratio grows to about 7.39. The ranking stays the same. The frequency with which you see the runner-up changes.',
'If you always choose the highest score, changing a positive temperature alone has no effect on that choice. The slider matters because the button samples from the distribution.'
]),
('inference','Why long answers take time',[
'Training can score many positions of a known sequence in parallel. The target at each position is the next token in the training text. The loss penalizes the model when it assigns that target a low probability.',
'During generation, the next token is unknown until the model chooses it. Once the prompt has been processed, a key-value cache can reuse work from earlier positions. Each new step still depends on the previous choice.',
'That distinction is why I would measure time to first token separately from tokens per second. A long prompt can delay the first visible word. A long answer can keep a user waiting even if the first word appeared almost instantly.'
])]),
dict(key='http',slug='http-from-scratch',topic='Networking',date='28 May 2026',
title='What happens when you refresh a dashboard?',
subtitle='Trace an HTTP request from a browser to a server and find out why a successful refresh can return no data.',
case=('Follow a check through ping.me','/projects/ping-me/'),
sources=[('IETF · HTTP Semantics, RFC 9110','https://www.rfc-editor.org/rfc/rfc9110.html'),('MDN · HTTP caching','https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching'),('MDN · Cross-origin resource sharing','https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS')],
sections=[
('request','One click, two timelines',[
'An uptime dashboard says a website is down. You refresh. The spinner disappears almost instantly and the red indicator is still there. Did the dashboard check the website again?',
'In my uptime monitor, ping.me, the scheduler and workers measure availability. The dashboard reads their stored results. Refreshing the dashboard asks for a representation of the latest measurement. The worker has its own schedule.',
'Let’s build a small example API around that distinction. The paths and version numbers below are invented for this walkthrough.'
]),
('request-format','What the browser asks for',[
'For a new connection to an HTTPS origin, a client typically resolves the hostname, establishes a connection and negotiates encryption. Existing connections can be reused. HTTP/1.1 and HTTP/2 commonly run over TCP. HTTP/3 uses QUIC, which integrates TLS and runs over UDP.',
'The wire format varies, but the method, target, headers and optional body have the same basic roles. HTTP/1.1 is handy for a walkthrough because you can read the request directly.',
block('GET /checks/42 HTTP/1.1\nHost: monitor.example\nAccept: application/json'),
'The path identifies a resource. <code>GET</code> asks for its current representation. The <code>Accept</code> header tells the server which formats the client can handle. The server’s <code>Content-Type</code> describes what it actually sends.',
block('HTTP/1.1 200 OK\nContent-Type: application/json\nCache-Control: private, no-cache\nETag: "v7"\n\n{"id":42,"state":"down"}'),
'The server has supplied a validator, <code>"v7"</code>. The browser can store this response privately, but it has to check with the server before reusing it. That is what <code>no-cache</code> means here. To instruct a cache not to store the response, use <code>no-store</code>.'
]),
('cache','The useful empty response',[
'The browser can now send <code>If-None-Match: "v7"</code>. If the current representation still has that tag, the server can respond with <code>304 Not Modified</code>. The cache reuses the stored body. If the tag has changed, the server can return a new body with a <code>200</code>.',
http_demo,
'Try the unchanged and updated cases. Both contact the server. The difference is whether a new body crosses the network. A 304 can save bandwidth while still costing a round trip.',
'There is a more subtle issue. A perfectly fresh HTTP response can contain a measurement taken ten minutes ago. I would show the time of the last successful probe alongside the status. The time of the browser refresh answers a different question.'
]),
('failures','Which step failed?',[
'When a refresh appears broken, I start with the Network panel. Did the browser make a request? Did it get a response? Could the page read the response? Those questions separate three different failures.',
'A DNS failure happens before an HTTP status exists. A <code>503</code> means a server responded and reported temporary unavailability. A browser may also receive a response but prevent JavaScript from reading it because the cross-origin policy does not allow that access.',
'The method matters when deciding whether to retry. Repeating a GET should have the same intended effect, even though the returned observation can change. Repeating a POST that creates a monitor might create two. For a create operation, I would give each logical request an idempotency key and have the server recognize repeats.',
'Back at the red indicator, I would compare the measurement timestamp, the response status and the last worker run. A new GET cannot rescue a stalled worker.'
])]),
dict(key='access',slug='authentication-and-authorization',topic='Backend engineering',date='28 May 2026',
title='Signed in. Can I edit this dashboard?',
subtitle='A valid session establishes who made a request. A separate decision determines what that person can do.',
case=('See my dashboard work at MrMed','/experience/mrmed/'),
sources=[('OWASP · Authorization Cheat Sheet','https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html'),('OWASP · Session Management Cheat Sheet','https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html'),('IETF · HTTP response status codes','https://www.rfc-editor.org/rfc/rfc9110.html#name-status-codes')],
sections=[
('identity','A dashboard with two teams',[
'Imagine a product with two teams, Maps and Search. Mira can edit the Maps dashboard. She can also read the Search dashboard. The same person, the same browser and the same session have two different sets of permissions.',
'Authentication establishes that the request belongs to Mira. Authorization decides whether Mira may perform a particular action on a particular dashboard. I find the second question easier to reason about when I write down all three pieces — the person, the action and the resource.',
'Leave the resource out and you get a dangerously vague question. “Is Mira an editor?” Yes. “Is Mira an editor for Search?” No.'
]),
('session','What a session tells the server',[
'In a cookie-based design, the user signs in through an authentication service. After successful verification, the server can establish a session and send an opaque identifier in a cookie. On subsequent requests the browser sends that cookie when the cookie rules permit it.',
'The server looks up the session and checks whether it is valid, expired or revoked. It can now identify the account. It still needs to resolve the target dashboard and its current team membership.',
'A signed token can be another way to carry identity and claims. A valid token can outlive a change to someone’s permissions. If the product promises immediate removal of editing access, the design has to enforce that promise, for example by checking current membership on every write.',
'The important timing question is what happens when Mira loads the edit screen, loses her role and then clicks Save. A check that ran only while rendering the page is already out of date.'
]),
('policy','Write the rule down',[
'For this example, every dashboard belongs to one team. Viewers can read. Editors can read and rename. Anyone without a membership gets no access. The server resolves the team from the stored dashboard. The client only supplies the dashboard identifier and the proposed edit.',
block('def allowed(membership, action):\n    if action == "read":\n        return membership in {"viewer", "editor"}\n    if action == "rename":\n        return membership == "editor"\n    return False'),
'This function represents just the policy. The request handler must supply a verified identity, load the right membership and enforce the decision where the operation happens. Unknown operations fall through to a denial.',
access,
'An unauthenticated request can receive a 401 challenge. A signed-in account without the required permission can receive 403. Some APIs use 404 for inaccessible resources to avoid disclosing their existence. The interface should follow a deliberate, consistent policy.'
]),
('test','The tests I would keep',[
'I would keep separate tests for a viewer reading and renaming the same dashboard. Then I would hold the role fixed and change only the team. This catches the mistake of treating editor as a global privilege.',
'The next test changes membership after the page opens. The last test sends the same edit through every supported interface, including any bulk endpoint. Different routes can reach the same operation and should enforce the same rule.',
'Hiding the Rename button is useful because it saves a viewer a pointless click. The server-side decision is what protects the dashboard.'
])]),
dict(key='json',slug='json-serialization',topic='Data formats',date='28 May 2026',
title='What survives a JSON round trip?',
subtitle='Send a timestamp, a missing field and a large ID through a browser. Only some of them come back as you expect.',
case=('Explore the systems behind my projects','/projects/'),
sources=[('IETF · JSON, RFC 8259','https://www.rfc-editor.org/rfc/rfc8259.html'),('MDN · JSON.stringify','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/stringify'),('MDN · JSON.parse','https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/JSON/parse')],
sections=[
('values','A measurement leaves the worker',[
'Suppose a worker has just checked a website. In memory it holds a timestamp, a response time and an optional error. The dashboard runs in a different process, possibly on another machine. It cannot read the worker’s memory. The two sides need an agreed representation.',
'Serialization turns a value into a representation that can be stored or sent. Deserialization reads that representation back into values. JSON is a text format for the middle of that trip. To send JSON over the network, a program usually encodes the text as UTF-8 bytes.',
block('const tick = {\n  checkedAt: new Date("2026-05-28T10:00:00Z"),\n  ms: 84,\n  error: undefined\n}\n\nconst text = JSON.stringify(tick)\nconst copy = JSON.parse(text)'),
'The property names look familiar. The values deserve a second look.'
]),
('types','A date loses its type',[
'JSON has strings, numbers, booleans, null, arrays and objects. It has no dedicated date type. JavaScript’s Date object supplies a JSON representation for itself, so a valid date normally becomes an ISO-formatted string.',
block('typeof copy.checkedAt         // "string"\ncopy.checkedAt instanceof Date // false\n"error" in copy               // false'),
'The timestamp still describes the same instant, but the receiving code cannot call Date methods on that string. Parse it deliberately at a boundary where you know the field represents a timestamp.',
'Meanwhile, <code>undefined</code> disappears from this object entirely. Put the same value in an array and serialization produces <code>null</code> at that position. A missing field may mean “leave the existing value alone” in an update API, while an explicit null may mean “clear this value”. The API has to define those meanings.'
]),
('precision','An ID that changes in transit',[
'Consider the ID <code>9007199254740993</code>. The text is valid JSON. But ordinary JavaScript numbers use double-precision floating point, and this integer is outside the range where consecutive integers are all represented exactly.',
json_demo,
'Select Large ID, then Quoted ID. The first gets rounded when the browser parses the number. Wrapping that rounded result in a string afterward is too late. The second stays intact because it was a string before parsing.',
'For identifiers that never participate in arithmetic, I would use strings on both ends. A field called <code>ms</code> has a different job. A numeric representation makes sense there, together with an agreed unit and range.'
]),
('contract','A valid document can still be wrong',[
'Try entering <code>{"ms":"very fast"}</code>. It parses cleanly. It would still break a chart expecting a number. Syntax checks answer whether the input can be read. A schema answers whether the values fit this particular application.',
'For the monitoring example I would require a timestamp with a time zone, a string ID and a nonnegative duration when a response exists. I would represent timeouts explicitly instead of inventing a response time of zero.',
'When testing a round trip, I care whether the dashboard identifies the same check, displays the same instant and plots the same duration. Comparing the original JSON text byte for byte would miss the point. Even harmless changes in spacing can change that text.'
])])
]

def url(post):
    return '/writing/'+post['slug']+'/'

def minutes(post):
    count=sum(len(re.sub(r'<[^>]+>', '', para).split()) for _, _, paras in post['sections'] for para in paras)
    return f'{ceil(count/195)} min read'

def artwork(key):
    """Each figure illustrates the article topic, independent of its interactive example."""
    if key=='tokens':
        paths=''.join(f'<path d="M{110+i*54} 150 Q{110+i*54} {32+i*8} 326 150" opacity="{.32+i*.15}"/>' for i in range(4))
        tiles=''.join(f'<rect x="{94+i*54}" y="150" width="32" height="32" rx="3"/>' for i in range(4))
        scene=f'<g fill="none" stroke="currentColor" stroke-width="1.6">{paths}</g><g fill="currentColor">{tiles}</g><rect x="310" y="150" width="32" height="32" rx="3" class="accent"/><text x="326" y="172" text-anchor="middle" fill="#161912">?</text>'
    if key=='http':
        scene='''<g fill="none" stroke="currentColor" stroke-width="1.8">
        <rect x="67" y="79" width="76" height="87" rx="4"/><path d="M67 102h76M78 91h5m5 0h5m5 0h5"/>
        <path d="M158 105h108l-8 -7m8 7-8 7M266 144H158l8 7m-8-7 8-7"/>
        <rect x="280" y="79" width="70" height="39" rx="4"/><rect x="280" y="127" width="70" height="39" rx="4"/></g>
        <path d="M293 98h11m-11 48h11" stroke="currentColor" stroke-width="4"/>
        <circle cx="335" cy="98" r="5" class="accent"/><circle cx="335" cy="146" r="5" class="accent"/>
        <g font-size="12" text-anchor="middle" fill="currentColor"><text x="211" y="94">GET</text><text x="211" y="164">304</text></g>'''
    if key=='access':
        scene='''<g fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="145" cy="120" r="71"/><circle cx="277" cy="120" r="71"/>
        <circle cx="145" cy="104" r="14"/><path d="M116 149a29 26 0 0 1 58 0"/>
        <rect x="251" y="110" width="52" height="39" rx="4"/>
        <path d="M261 110V96a16 16 0 0 1 32 0v14"/></g>
        <circle cx="211" cy="120" r="17" class="accent"/><path d="M203 120l6 6 10-12" stroke="#16200b" fill="none" stroke-width="3"/>'''
    if key=='json':
        scene='''<g fill="currentColor" font-size="96" text-anchor="middle"><text x="86" y="151">{</text><text x="334" y="151">}</text></g>
        <g stroke="currentColor" stroke-width="10"><path d="M128 86h41m12 0h8m12 0h80M128 120h57m12 0h8M128 154h33m12 0h8m12 0h62"/></g>
        <path class="accent" d="M217 114h45v12h-45z"/></svg>'''.replace('</svg>','')
    return f'<div class="inkart ink-{key}" aria-hidden="true"><svg viewBox="0 0 420 240">{scene}</svg></div>'

def publish(page,reading,ic,back):
    cards=[]
    for i,p in enumerate(posts):
        key=p['key']
        cards.append(f"""<a class="postcard" href="{url(p)}">
        {artwork(key)}<small>{p['topic']} <span>{minutes(p)}</span></small>
        <h2>{p['title']}{ic('right')}</h2><p>{p['subtitle']}</p></a>""")
        sections=''.join(f'<section id="{id}"><h2>{h}</h2>'+''.join(v if v.startswith(('<figure','<pre')) else f'<p>{v}</p>' for v in paras)+'</section>' for id,h,paras in p['sections'])
        outline=''.join(f'<a href="#{id}">{h}</a>' for id,h,_ in p['sections'])
        refs=''.join(f'<a href="{target}" target="_blank" rel="noopener">{t} {ic("ne")}</a>' for t,target in p['sources'])
        n=posts[(i+1)%len(posts)]
        content=f"""<div class="wrap post">{back('/writing/','Writing')}
        <article><div class="postlead">
        <div><small>{p['topic']} · {minutes(p)}</small>
        <h1>{p['title']}</h1><p>{p['subtitle']}</p>
        <div class="bytext">Krishna Mohan · Originally published {p['date']}</div></div>
        {artwork(key)}</div>
        <div class="readingroom"><aside><small>In this article</small>{outline}
        <button class="sharelink" id="copyarticle">{ic('link')} Copy link</button></aside>
        <div class="prose">{sections}
        <section class="citations"><h2>Further reading</h2>{refs}</section>
        <a class="related" href="{p['case'][1]}">{p['case'][0]} {ic("right")}</a>
        </div></div></article>
        <a class="nextpage" href="{url(n)}"><div><small>Next article</small><h2>{n['title']}</h2></div>{ic('right')}</a></div>"""
        page(url(p),p['title'],p['subtitle'],content,'writing',body='essay')
    intro='<div class="titleblock"><small>Writing</small><h1>From first principles.</h1><p>Notes on machine learning and software, with examples you can change as you read.</p></div>'
    shelf=f'<section class="chapter" id="reading"><div class="heading"><h2>Reading list</h2><span class="sub">Papers and essays by other authors</span></div>{reading}</section>'
    page('/writing/','Writing','Four illustrated articles on transformers, HTTP, authorization and JSON, with interactive examples.', '<div class="wrap writing">'+intro+'<div class="postgrid">'+''.join(cards)+'</div>'+shelf+'</div>')
