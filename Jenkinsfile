pipeline {
  agent any

  options {
    disableConcurrentBuilds()
  }

  triggers {
    pollSCM('H/5 * * * *')
  }

  environment {
    REGION      = 'ap-southeast-2'
    REPO        = 'expense-api'
    CLUSTER     = 'expense-cluster'
    SERVICE     = 'expense-api-svc'
    TASK_FAMILY = 'expense-api-task'
  }

  stages {
    stage('Checkout main') {
      steps {
        git branch: 'main', url: 'https://github.com/rohandinda/expenseTracker.git'
      }
    }

    stage('Build image') {
      steps {
        dir('backend') {
          sh 'docker build -t expense-api:build-${BUILD_NUMBER} .'
        }
      }
    }

    stage('Push to ECR') {
      steps {
        dir('backend') {
          sh '''
            ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
            ECR_URI=$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$REPO
            TAG=build-${BUILD_NUMBER}

            aws ecr get-login-password --region $REGION \
              | docker login --username AWS --password-stdin \
                $ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com

            docker tag expense-api:$TAG $ECR_URI:$TAG
            docker push $ECR_URI:$TAG
            echo "PUSHED=$ECR_URI:$TAG"
          '''
        }
      }
    }

    stage('Deploy to ECS') {
      steps {
        sh '''
          ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
          IMAGE=$ACCOUNT_ID.dkr.ecr.$REGION.amazonaws.com/$REPO:build-${BUILD_NUMBER}

          aws ecs describe-task-definition \
            --task-definition $TASK_FAMILY --region $REGION \
          | jq --arg IMAGE "$IMAGE" '
              .taskDefinition | {
                family,
                networkMode,
                requiresCompatibilities,
                cpu,
                memory,
                executionRoleArn,
                containerDefinitions
              }
              | .containerDefinitions[0].image = $IMAGE
            ' > "$WORKSPACE/task-def.json"

          NEW_ARN=$(aws ecs register-task-definition \
            --cli-input-json file://$WORKSPACE/task-def.json \
            --region $REGION \
            --query 'taskDefinition.taskDefinitionArn' --output text)

          echo "NEW_TASK_DEF=$NEW_ARN"

          aws ecs update-service \
            --cluster $CLUSTER --service $SERVICE \
            --task-definition "$NEW_ARN" \
            --force-new-deployment --region $REGION

          aws ecs wait services-stable \
            --cluster $CLUSTER --services $SERVICE --region $REGION
        '''
      }
    }
  }

  post {
    always {
      sh 'docker image prune -f || true'
    }
  }
}