#!/bin/bash
# scripts/ota-rollback.sh
# Emergency OTA rollback script
# Usage: ./scripts/ota-rollback.sh [channel] [reason]
#
# Examples:
#   ./scripts/ota-rollback.sh                    # Production rollback
#   ./scripts/ota-rollback.sh staging            # Staging rollback
#   ./scripts/ota-rollback.sh production "Crash rate increased to 2%"

set -e

# Arguments
CHANNEL="${1:-production}"
REASON="${2:-Emergency rollback}"
SLACK_WEBHOOK="${SLACK_WEBHOOK_RELEASES:-}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Timestamp for logging
TIMESTAMP=$(date -u +"%Y-%m-%d %H:%M:%S UTC")
EXECUTOR=$(whoami)

echo ""
echo -e "${YELLOW}======================================${NC}"
echo -e "${YELLOW}       OTA Rollback Initiated         ${NC}"
echo -e "${YELLOW}======================================${NC}"
echo ""
echo "Channel: $CHANNEL"
echo "Reason:  $REASON"
echo "Time:    $TIMESTAMP"
echo "User:    $EXECUTOR"
echo ""

# Pre-flight check 1: Stallion CLI installed
echo -e "${YELLOW}[1/5] Checking Stallion CLI...${NC}"
if ! command -v stallion &> /dev/null; then
    echo -e "${RED}Error: Stallion CLI not found${NC}"
    echo ""
    echo "Install with: npm install -g @stallion-tech/cli"
    echo "Then run: stallion login"
    exit 1
fi
echo -e "${GREEN}      Stallion CLI found${NC}"

# Pre-flight check 2: Authentication
echo -e "${YELLOW}[2/5] Checking authentication...${NC}"
if ! stallion whoami &> /dev/null; then
    echo -e "${RED}Error: Not authenticated to Stallion${NC}"
    echo ""
    echo "Run: stallion login"
    echo "Then retry this script."
    exit 1
fi
STALLION_USER=$(stallion whoami 2>/dev/null | head -1)
echo -e "${GREEN}      Authenticated as: $STALLION_USER${NC}"

# Show current status
echo ""
echo -e "${YELLOW}[3/5] Current release status:${NC}"
echo "--------------------------------------"
stallion status --channel "$CHANNEL" 2>&1 || {
    echo -e "${RED}Error: Failed to get status for channel '$CHANNEL'${NC}"
    echo "Verify the channel name is correct."
    exit 1
}
echo "--------------------------------------"
echo ""

# Confirm rollback
echo -e "${YELLOW}[4/5] Confirmation required${NC}"
echo ""
echo "You are about to rollback the $CHANNEL channel."
echo "This will revert users to the previous stable bundle."
echo ""
read -p "Proceed with rollback? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo ""
    echo "Rollback cancelled by user."
    exit 0
fi

# Execute rollback
echo ""
echo -e "${YELLOW}[5/5] Executing rollback...${NC}"
echo ""

if stallion rollback --channel "$CHANNEL"; then
    echo ""
    echo -e "${GREEN}======================================${NC}"
    echo -e "${GREEN}        Rollback Successful!          ${NC}"
    echo -e "${GREEN}======================================${NC}"
else
    echo ""
    echo -e "${RED}======================================${NC}"
    echo -e "${RED}         Rollback Failed!             ${NC}"
    echo -e "${RED}======================================${NC}"
    echo ""
    echo "Check Stallion console for details."
    echo "Try manual rollback: stallion rollback --channel $CHANNEL"
    exit 1
fi

# Verify rollback
echo ""
echo -e "${YELLOW}Verifying rollback:${NC}"
echo "--------------------------------------"
stallion status --channel "$CHANNEL"
echo "--------------------------------------"

# Notify Slack (if webhook configured)
if [ -n "$SLACK_WEBHOOK" ]; then
    echo ""
    echo -e "${YELLOW}Sending Slack notification...${NC}"

    SLACK_PAYLOAD=$(cat <<EOF
{
    "text": "OTA Rollback Executed",
    "blocks": [
        {
            "type": "header",
            "text": {
                "type": "plain_text",
                "text": "OTA Rollback Completed"
            }
        },
        {
            "type": "section",
            "fields": [
                {
                    "type": "mrkdwn",
                    "text": "*Channel:*\n$CHANNEL"
                },
                {
                    "type": "mrkdwn",
                    "text": "*Executed by:*\n$EXECUTOR"
                }
            ]
        },
        {
            "type": "section",
            "fields": [
                {
                    "type": "mrkdwn",
                    "text": "*Time:*\n$TIMESTAMP"
                },
                {
                    "type": "mrkdwn",
                    "text": "*Reason:*\n$REASON"
                }
            ]
        },
        {
            "type": "context",
            "elements": [
                {
                    "type": "mrkdwn",
                    "text": "Users will receive previous stable version on next app launch."
                }
            ]
        },
        {
            "type": "divider"
        },
        {
            "type": "section",
            "text": {
                "type": "mrkdwn",
                "text": "*Next Steps:*\n1. Create incident ticket\n2. Monitor Bugsnag crash-free rate\n3. Investigate root cause\n4. Fix and re-release via standard process"
            }
        }
    ]
}
EOF
)

    if curl -s -X POST "$SLACK_WEBHOOK" \
        -H 'Content-type: application/json' \
        -d "$SLACK_PAYLOAD" > /dev/null; then
        echo -e "${GREEN}      Slack notification sent${NC}"
    else
        echo -e "${YELLOW}      Warning: Slack notification failed${NC}"
        echo "      Post manually to #mobile-releases"
    fi
else
    echo ""
    echo -e "${YELLOW}Note: Slack notification not sent (SLACK_WEBHOOK_RELEASES not set)${NC}"
    echo "Post manually to #mobile-releases:"
    echo ""
    echo "  OTA Rollback Complete"
    echo "  Channel: $CHANNEL"
    echo "  Reason: $REASON"
    echo "  Executed by: $EXECUTOR at $TIMESTAMP"
fi

# Next steps
echo ""
echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}            Next Steps               ${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo "1. Create incident ticket in Jira"
echo "   - Tag: ota-incident"
echo "   - Include rollback timeline"
echo ""
echo "2. Monitor Bugsnag crash-free rate"
echo "   - Should stabilize to 99.5%+ within 30 minutes"
echo ""
echo "3. Investigate root cause"
echo "   - Why did this happen?"
echo "   - Why wasn't it caught in testing?"
echo ""
echo "4. Fix and re-release"
echo "   - PR with fix + regression test"
echo "   - Use staged rollout: 5% -> 25% -> 50% -> 100%"
echo ""
echo -e "${GREEN}Runbook: playbook/ota-integration/rollback-procedure.md${NC}"
echo ""
