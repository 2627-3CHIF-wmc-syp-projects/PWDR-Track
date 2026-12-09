## PWDR-Track

_A social ski tracker_

## 1. Initial Situation

### 1.1. Current Situation

Recreational skiers often spend their ski days in groups. They want to record their activities, compare their experiences and remember the routes they have taken.

Information about a ski day is often spread across different places: activity recordings, photos, group chats and resort websites. Sharing a complete overview with friends requires several separate steps. Information about friends’ runs and personal progress throughout the season is also difficult to bring together.

The project focuses on recreational skiers and small groups of friends.

### 1.2. Potential for Improvement

Scattered information makes it difficult to review a ski day and compare activities with friends. Users have to switch between different services and manually combine recordings, statistics and photos.

The main opportunities for improvement are:
- **Less effort**: Users can record, review and share a ski day in one place.
- **Better overview**: Daily and seasonal statistics make personal progress easier to understand.
- **Easier coordination**: Friends can share selected activities with a clearly defined audience.
- **More reliable recording**: Temporary loss of mobile reception should not interrupt an activity recording.
The actual time spent on these tasks has not yet been measured. Before implementation, at least five potential users will be interviewed to check these problems and establish a baseline for the usability evaluation.

### 1.3. Stakeholders

| Stakeholder | Internal / external | Interest |
|---|---|---|
| Project team | Internal | Deliver a manageable, working system within the available time. |
| Team member responsible for operation | Internal | Set up, maintain and troubleshoot the system with reasonable effort. |
| Recreational skiers | External | Record ski days and review understandable statistics. |
| Friends and ski groups | External | Share activities and compare experiences within their group. |
| Test users | External | Try the system easily and provide feedback. |
| Supervising teacher | External | Evaluate the proposal, development process and final result. |
| Map and weather data providers | External | Ensure their services are used according to their conditions. |

## 2. Objectives

### 2.1. Goals

PWDR-Track will let users record ski activities, review daily and seasonal statistics, and share selected experiences with friends. Small groups, called clans, will support comparisons based on vertical meters, skied kilometers and completed activities.

The first version focuses on activity recording and social sharing. Recording reliability and location privacy take priority over additional features.

| Goal | Type | For whom | How you can tell (success criterion) |
|---|---|---|---|
| Activity recordings so users can review their whole ski day. | Outcome goal | Skiers | Location data for the tracking is recorded without any loss of data. |
| Provide an understandable activity overview so users can review their performance. | Outcome goal | Skiers | Every saved test activity displays its route, duration, distance and vertical metres. Calculations differ by no more than 5% from expected values for predefined reference recordings. |
| Let users control who can view their activities. | Outcome goal | Skiers and friends | New activities are private by default. All defined access tests pass for private, friends-only and public activities, including attempts by unauthorised users. |
| Support comparisons within small groups. | Outcome goal | Ski groups | A user can create a clan, invite members and view a weekly vertical metre ranking. Tests confirm correct totals and a maximum of 10 members. |
| Make the main workflow easy to complete. | Outcome goal | New users | At least four of five test users can start, stop, review and share an activity within three minutes of active interaction, without assistance. Recording time is excluded. |
| Validate the main user needs before committing to the final feature scope. | Process goal | Project team | At least five user interviews are documented, and the agreed requirements are reviewed with the supervising teacher before implementation begins. |


### 2.2. Non-Goals

- The system does not provide avalanche assessments, recommend safe freeride routes or replace professional mountain advice.
- The system does not provide emergency monitoring, rescue coordination or guaranteed live location sharing.
- The project does not include commercial giveaways, physical prizes or payment processing.
- The system does not provide automatic lift detection or automatic activity start and stop.
- The project does not include resort event calendars or restaurant occupancy predictions.
- Rankings do not reward top speed.

## 3. Opportunities and Risks
The project supports the product direction of combining personal ski records with sharing among small groups. Reliable recordings and useful summaries could encourage users to return throughout the season. Privacy controls could make users more comfortable sharing their activities.

| Opportunity | Expected benefit |
|---|---|
| Daily and seasonal summaries | Users can follow their progress throughout the season. |
| Small-group comparisons | Friends have a reason to participate regularly. |
| Shareable activity images | Users can share their experiences outside the system. |
| Clear audience controls | Users can decide who sees their location history. |

| Risk | Possible consequence | Response |
|---|---|---|
| The feature scope is too large. | Core functions remain incomplete. | Complete recording, summaries and privacy controls before clan features and image export. |
| Background recording behaves differently across devices. | Parts of an activity may be missing. | Test recording on the selected target devices early. |
| Location measurements are inaccurate. | Distance and vertical metre statistics may be misleading. | Filter implausible measurements and evaluate calculations using reference recordings. |
| Suitable winter testing is unavailable. | Realistic validation may be delayed. | Validate recording outdoors and use reference recordings; document the limits of testing without skiing. |

| Assumption | Source | How it will be checked |
|---|---|---|
| Skiers want recording and social features in one product. | Supplied project mind map | Interviews with at least five potential users |
| Clans with up to 10 members fit the intended groups. | Supplied project mind map | User interviews and prototype feedback |
| Suitable phones are available for outdoor testing. | Planning assumption | Device inventory before implementation |
| The project can use existing development equipment. | Planning assumption | Confirmation by the project team |

## 4. Planning

| Milestone (verifiable result) | Date | Responsible | Effort (h) |
|---|---|---|---|
| UI mock-ups for the planned app screens, including shared design and navigation, are complete and reviewed. | To be agreed | Design owner — name to be assigned | To be estimated |
| An outdoor recording can be saved and reopened without mobile data, daily and seasonal summaries pass the reference-data checks, and runs can be mapped, published, found by difficulty and planned as routes. | 15 January 2027 | Tracking owner — name to be assigned | 48–73 |
| Sharing permissions and clan rankings pass their acceptance tests, and clan challenges and rewards, activity image export, the ski buddies map and community notes work. | 5 February 2027 | Social features owner — name to be assigned | 43–64 |
| Users can view ski resorts on a map, customise pins, rate resorts and add them to a bucket list. | To be agreed | Resort map owner — name to be assigned | To be estimated |
| An "I am OK" check-in pop-up appears when users open their phone. | To be agreed | Safety owner — name to be assigned | To be estimated |
| Users can view snow depth, weather forecasts, piste status, webcams and alerts for ski resorts. | To be agreed | Resort information owner — name to be assigned | To be estimated |
| The final version, setup instructions, test report, five documented usability tests and demonstration are complete. | 12 February 2027 | Release owner — name to be assigned | 18–25 |

## 5. Technology

### 5.1. Architecture

The system consists of a React Native app built with Expo and a backend API connected to a central PostgreSQL database. The mobile app additionally uses a local SQLite database as temporary storage for recordings.

The app uses Expo Location for device location access. Recording continues while the app is in the background, and recorded points are written to the local SQLite database. They are uploaded to the backend API when a connection is available and removed from the device only after the backend confirms that they were saved.

In a browser, the same React Native codebase runs through Expo web support (React Native for Web) and communicates with the backend API. The browser version supports resort exploration, bucket lists and activity viewing and sharing. Reliable background recording and local SQLite storage are mobile features.

### 5.2. Technology Choices

| Area | Choice | Reason |
|---|---|---|
| Language | TypeScript | It provides a shared language and reusable data types across the React Native app and the backend. |
| Frontend | React Native with Expo | It provides one codebase for Android and the browser and gives direct access to the native device features needed for recording. |
| Native location access | Expo Location and TaskManager | They support location updates and background recording on supported mobile devices with the required permissions. |
| Backend | Node.js with Express | It exposes an API for users, friendships, activities, resorts, bucket lists and sharing permissions. |
| Central database | PostgreSQL | It is a scalable relational database that handles many concurrent users and growing amounts of location data. |
| Temporary mobile storage | SQLite through Expo SQLite | It is a lightweight embedded database that stores recorded points on the device, even without mobile reception, until an upload succeeds. |
| Map display | OpenSkiMap | Uses OpenStreetMap and provides information about marked trails and resorts. |
| Target platforms | Web browsers and Android | The browser supports planning and social features, while Android provides the initial platform for native recording tests. |

### 5.3. Database Choices

The system uses two databases because the mobile device and the server have different requirements.

#### SQLite: Temporary Storage in the Mobile App

| Strength | Benefit for PWDR-Track |
|---|---|
| Embedded and serverless | The database runs inside the app, so saving recorded points does not depend on a network connection. |
| Lightweight | It needs little storage, memory and processing power on a phone. |
| No configuration or administration | Users do not have to install or maintain anything besides the app. |
| Reliable transactions | Committed points remain intact if the app is closed or crashes. |
| Single-file storage | Pending recordings are kept in one local file that is easy to manage. |
| Supported by Expo | Expo SQLite integrates directly with the React Native app. |

SQLite is not the permanent store for user data. It only buffers recordings until the backend has saved them in PostgreSQL.

#### PostgreSQL: Central Backend Database

| Strength | Benefit for PWDR-Track |
|---|---|
| Scalability | It can grow with the number of users, activities and location points through indexing, table partitioning and read replicas. |
| High concurrency | Multi-version concurrency control lets many users upload and view activities at the same time. |
| Data integrity | Transactions, foreign keys and constraints keep users, friendships, clans and activities consistent. |
| Powerful queries | Aggregations and window functions support daily summaries, seasonal statistics and clan rankings. |
| Access control | Roles and row-level security can add a second layer of protection to the permission checks in the backend API. |
| Extensibility | The PostGIS extension adds geographic data types and queries for routes, resorts and nearby locations. JSON support allows flexible data where needed. |
| Open source and mature | It is free to use, well documented and widely supported by hosting providers and Node.js libraries. |

Unlike SQLite, PostgreSQL runs as a separate server. It therefore requires additional setup, access configuration and backups as part of operating the system.

### 5.4. Responsibilities of Each Layer

| Layer | Responsibility |
|---|---|
| React Native app | Display maps, recording controls, activity summaries, bucket lists and sharing settings. On mobile, also handle location permissions, native recording and uploads of locally recorded points. |
| Local SQLite database | Temporarily store recorded location points on the mobile device until their upload is confirmed. |
| Backend API | Authenticate users, validate requests, calculate authoritative activity summaries and enforce sharing permissions. |
| Central PostgreSQL database | Permanently store users, friendships, clans, uploaded activities, location points, resorts and bucket-list entries. |

Data requests and uploads of locally recorded points go from the React Native app to the same backend API.

The backend checks access permissions for every protected request, regardless of whether it comes from the browser version or the mobile app.
