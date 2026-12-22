/**
 * Type: rule
 * Purpose: Match outside of working hours and route traffic to the policy named on the SCRIPT rule.
 *
 * Config example:
 *   [Rule]
 *   SCRIPT,OffHoursRule,Proxy-Group
 *
 *   [Script]
 *   OffHoursRule = type=rule, script-path=/path/to/time-based-rule.js
 *
 * Notes:
 * - Time is based on the local time of the device running Chute; adjust START_HOUR / END_HOUR as needed.
 * - matched: true uses the policy on this SCRIPT rule; matched: false continues to the next rule.
 * Requirements: Chute Pro.
 */
var START_HOUR = 9;
var END_HOUR = 18;
var hour = new Date().getHours();
var isWorkHours = hour >= START_HOUR && hour < END_HOUR;

$done({ matched: !isWorkHours });
