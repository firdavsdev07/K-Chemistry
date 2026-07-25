import sys

with open('src/routes/result/[id]/+page.svelte', 'r') as f:
    text = f.read()

# Replace ConcertTicketPass
start_marker = '<!-- Cosmic Credentials Section: K-Pop Concert Ticket (Free feature) -->'
end_marker = '<!-- Premium Section -->'

start_idx = text.find(start_marker)
end_idx = text.find(end_marker)

if start_idx != -1 and end_idx != -1:
    replacement = """<!-- Cosmic Credentials Section: K-Pop Concert Ticket (Free feature) -->
		<ConcertTicketPass
			score={data.test.score}
			testId={data.test.id}
			{userName}
			{stageName}
			{idolGroup}
			{qrCodeDataUrl}
			{ticketCardImgUrl}
			isInAppBrowser={isInAppBrowser()}
		/>

		"""
    text = text[:start_idx] + replacement + text[end_idx:]


# Replace InsightCards
start_marker = '<!-- Premium Section -->'
end_marker = '<!-- Bottom Section: Redirect to Studio for Card Gen -->'

start_idx = text.find(start_marker)
end_idx = text.find(end_marker)

if start_idx != -1 and end_idx != -1:
    replacement = """<!-- Premium Section -->
		<InsightCards
			isPremium={data.isPremium}
			premiumData={data.test.premiumData}
			premiumTeaser={data.test.premiumTeaser}
			{stageName}
			idolColor={data.test.idol.color}
			idolColorRgb={data.test.idol.color_rgb}
			onUnlock={handleUnlock}
		/>

		"""
    text = text[:start_idx] + replacement + text[end_idx:]

# Replace ResultExportModal
start_marker = '<!-- Export Studio Modal -->'
end_marker = '<!-- Hidden Premium Story Card (Rendered off-screen for html-to-image capture) -->'

start_idx = text.find(start_marker)
end_idx = text.find(end_marker)

if start_idx != -1 and end_idx != -1:
    replacement = """<!-- Export Studio Modal -->
<ResultExportModal
	{showExportModal}
	isPremium={data.isPremium}
	bind:exportCard
	bind:exportTicket
	bind:exportStory
	{sharing}
	{exporting}
	onclose={() => showExportModal = false}
	onUnlock={handleUnlock}
	onExportShare={handleExportShare}
	onExportDownload={handleExportDownload}
/>

"""
    text = text[:start_idx] + replacement + text[end_idx:]


with open('src/routes/result/[id]/+page.svelte', 'w') as f:
    f.write(text)

