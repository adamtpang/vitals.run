# Sensor Bio platform overview transcript

Source: [Sensor Bio - Platform Overview](https://www.youtube.com/watch?v=G_5n6vVRl5g)  
Channel: Sensor Bio  
Uploaded: October 19, 2026  
Duration: 9 minutes 39 seconds (579 seconds)  
Captions: YouTube English auto-generated captions, retrieved December 4, 2026 with yt-dlp (`kickoff.en.vtt`). There is no human-made caption track. Auto-captions can misspell names and drop or stutter words.  
Official video description chapters are used as section headings below. The description also says, at 0:22, "Remote Monitoring (see naming note below)", but no naming note appears in the public description text that yt-dlp returned.

This is not a recording of the Friday, December 4 kickoff talk. It is a pre-recorded walkthrough of the Sensor Bio web platform (the video opens on what the captions call the "staging platform"). Judging rules, schedule, and prizes are in the kickoff PDF, not in this video.

Timestamps mark the start of each paragraph. Obvious product names (Sensor Bio, Live Dashboard, Adherence Report, Signal Studio) are capitalized for readability. Odd auto-caption wording is left in place and flagged in brackets.

## [0:00] Introduction

Welcome to the Sensor Bio staging platform. In this video, we will briefly go over some of the amazing features offered in the main hub. We will take a look at remote monitoring, the Live Dashboard, Adherence Report, Signal Studio, user management, and some of the ways you can customize your experience. Let's begin.

## [0:22] Remote Monitoring

The remote monitoring tab opens up an individual participant data view. This table shows members along with their email, scores, and data metrics. Here, you can view any participant's data from the previous night. If you want to toggle between days, either use the arrows to quickly go back and forth, or click the calendar to select a specific day.

[0:52] Once on a day, toggling show active will filter by active users. If desired, you can send in-app notifications to users, such as "Charge your device." To do so, select the individual you wish to notify, a group of individuals, or everyone. If there is a specific cohort you wish to target, you can filter through them by selecting the drop-down menu, or by searching for the group. Once you have made your selection, click send notification. You will then be prompted to enter a title for the notification, a message, and the desired day and time for it to be sent, which will be in the user's local time. You can then click schedule, or send now, if you wish to send it immediately.

[1:41] Next is the ability to download and export data via CSV, with ranges and data types. After selecting a user or group of users, click on report, then enter the email address you wish to send the report to. This will generate a downloadable PDF or CSV report summarizing remote patient monitoring data, including metrics such as recovery, sleep, activity, steps, and vital trends. If you wish to hide blank records, toggling the checkbox will do so.

[2:17] If you desire more control and precision in reports, click download. Start by entering the email you wish to send the data to. Next, select a time window for desired reports, along with the specific metrics to include. You can also toggle between computed metrics and raw data. Computed metrics fill most needs, but raw data is available for custom analysis, requiring participants to sync sooner, with data being unprocessed and requiring specialized tools for analysis. At the bottom, select how you would like the data to be displayed.

## [2:54] Live Dashboard

The Live Dashboard offers near real-time data for monitored users, including heart rate, HRV, respiratory rate, and device battery status. This dashboard updates continuously, allowing you to quickly assess user status, monitor trends, and send notifications when needed. To send a notification, click on the clipboard icon under send notification for the desired user. Input a title for the notification, a message, and a delivery date and time. If you would rather send the notification immediately, select send now. Otherwise, click schedule.

[3:35] Note that the dashboard depends on app background settings. Battery visibility is critical for nudging participants. Lastly, you can adjust the page count at the bottom of the page, which ranges from 10 rows all the way up to 50.

## [3:48] Adherence Report

[Auto-caption wording:] "The The report defines what adherence means, including wear time thresholds and sleep." The official chapter title at this timestamp is "Adherence Report."

You can view key metrics here, showing if users are on track, at risk, or off track, to name a few. Scrolling down, we can see some metrics to filter users, including low battery. This will show all users who have a low battery. We can quickly notify a user about this by toggling the box next to their name. If we want to send out notifications to multiple users, we can either select a group of names or select the all members box. Now we can easily send a notification reminding the users that their battery is low.

[4:34] You can also filter through users, set custom parameters, and send out scheduled reports via email. There's a lot more than just that to explore in the Adherence Report. For a more detailed explanation from turning it on to receiving emails, please check out the Adherence Report video.

## [4:51] Signal Studio

The Signal Studio tab allows you to choose signals and conditions that trigger a notification. To start, click the add signal button. You will then be prompted to select what signal you wish to define conditions for. You can then change the threshold and trigger value. You can include multiple signals for a condition, change the condition to your liking, and select whether you want the condition to apply to all or any. All means every condition set must be met, whereas any means at least one must be met. When the condition is set, select the duration it must be held at the bottom. Then click continue.

[5:34] Next, select how you wish to deliver the notification. You can select a push mobile app notification, email, text message, a phone call, or multiple methods. You should notice an example of the notification being shown on the right-hand side of the screen. Insert a title for the message, the body text, and a call to action URL if desired. Once you're happy with the message, hit continue.

[6:00] This opens up the settings menu, allowing you to fine-tune your notification. At the top, you can select the notification cadence for the same user with once, daily, weekly, and smart as options. Smart is an AI decision that will notify the user based on their severity and history. You can also set a limit. How many notifications should this signal stop for a user? When it should reach the user, which also includes the window duration in hours, if there are groups to apply it to, with quiet no send hours, the schedule, and the optional priority set, which allows you to set a priority with lower numbers being evaluated first. You will then get to review and preview your desired metrics. If everything looks good, click activate signal. If you notice something is wrong, click back to quickly go in and change a desired metric.

## [6:57] User Management

The last tab in the users column is user management. Here, you can see and manage all the users in your organization. You can organize users by the date they joined, login activity, and source. To change a member's role, such as giving a team member admin level access for API keys and documentation without full super admin access, do so under the role column. For a more detailed view of a specific user, simply click on their name. You will then be brought to that user's information.

[7:33] You can organize users by giving them a tag, view their activity, and even set them as a developer. At the top of the screen, you You view a user's dashboard or write notes about a user. [Auto-caption stutter: "you You view."] You can also click on the drop-down menu for another view of the user's profile. Clicking on the dashboard brings up a comprehensive overview of the user. For a more detailed view of one of the scores at the top of the screen, simply click on it. Clicking on activity opens up this user's activity metrics, and clicking on an activity pops it up. You can also use the drop-down menu to navigate to these pages.

## [8:13] Customization

To customize the user experience, the customization tab under organization allows you to change the app to your liking. You can customize the mobile app dashboard and tabs, web dashboard features, and even insert custom surveys that can be sent out to users. Scroll down and you will see settings that cannot be changed manually. These settings can be changed by contacting a Sensor Bio staff administrator or support agent. The values shown here are for reference only, but include settings such as toggling external data sharing, which enables or disables sharing data to Apple Health or Google Fit, which can be useful for blinded study protocols.

## [8:59] API and SDK Keys

In the last column, developer tools, you can create API and SDK keys. To do so, click on the desired tab you wish to generate a key for. Next, click the button at the top that says create key. You will then be prompted to enter a key name along with an expiration date if desired. The process is the same for both API keys and SDK keys.

[9:28] That's it. We hope these videos made your experience navigating the dashboard easier. If you have any questions, we are here to help. Send an email to support@sensorbio.com.
